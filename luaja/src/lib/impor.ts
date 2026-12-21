/**
 * One-way data import for the move of luaja.com to its own Cloudflare account (Master AXTO v2, Phase 1.1).
 *
 * The old data lives in the old account's R2. A workflow of the repository p2nshooter/ulyah.com reads it with that
 * repository's own secrets and POSTs it here over HTTPS. No secret is shared between the repositories: the sender proves
 * who it is with a GitHub Actions OIDC token (signed by GitHub), checked here against GitHub's public keys — issuer,
 * audience, repository, event (push or manual run on a branch) and expiry. An object that already exists here is never
 * overwritten, so data written on the new site after the move always wins. Answers counts only, never content.
 */
const ISSUER = 'https://token.actions.githubusercontent.com';
export const AUDIENCE = 'https://luaja.com/api/impor';
export const SENDER_REPO = 'p2nshooter/ulyah.com';
export const BUCKETS = ['DATA', 'MEDIA', 'BACKUPS'] as const;
type Bucket = (typeof BUCKETS)[number];
const MAX_OBJECTS = 500;

type Claims = { iss: string; aud: string | string[]; repository: string; ref: string; event_name: string; exp: number; iat: number };
type Jwk = { kid: string; kty: string; n: string; e: string };
type Obj = { bucket: Bucket; key: string; b64: string; type?: string };
type Store = { head(k: string): Promise<unknown>; put(k: string, v: Uint8Array, o?: unknown): Promise<unknown> };

const b64uBytes = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
const b64uJson = <T>(s: string) => JSON.parse(new TextDecoder().decode(b64uBytes(s))) as T;
const b64Bytes = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export const allowedKey = (k: unknown): k is string => typeof k === 'string' && k.length > 0 && k.length < 512 && !k.includes('..') && !k.startsWith('/');

export async function verifyOidc(token: string, fetchImpl: typeof fetch = fetch, now = Date.now(), want: { aud: string; repo: string; ref?: string } = { aud: AUDIENCE, repo: SENDER_REPO }): Promise<Claims> {
  const [h, p, sig] = String(token ?? '').split('.');
  if (!h || !p || !sig) throw new Error('token');
  const head = b64uJson<{ alg: string; kid: string }>(h);
  const claims = b64uJson<Claims>(p);
  if (head.alg !== 'RS256' || !head.kid) throw new Error('alg');
  if (claims.iss !== ISSUER) throw new Error('iss');
  if (!(Array.isArray(claims.aud) ? claims.aud : [claims.aud]).includes(want.aud)) throw new Error('aud');
  if (claims.repository !== want.repo) throw new Error('repository');
  if (want.ref && claims.ref !== want.ref) throw new Error('ref');
  if (!['push', 'workflow_dispatch'].includes(claims.event_name) || !String(claims.ref).startsWith('refs/heads/')) throw new Error('event');
  if (!(claims.exp * 1000 > now) || !(claims.iat * 1000 <= now + 60_000)) throw new Error('exp');
  const conf = (await (await fetchImpl(`${ISSUER}/.well-known/jwks`)).json()) as { keys?: Jwk[] };
  const jwk = (conf.keys ?? []).find((k) => k.kid === head.kid);
  if (!jwk) throw new Error('kid');
  const key = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  if (!(await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64uBytes(sig), new TextEncoder().encode(`${h}.${p}`)))) throw new Error('sig');
  return claims;
}

export async function impor(request: Request, stores: Partial<Record<Bucket, Store>>, fetchImpl: typeof fetch = fetch): Promise<{ status: number; body: Record<string, unknown> }> {
  let claims: Claims;
  try { claims = await verifyOidc((request.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, ''), fetchImpl); } catch (e) { return { status: 401, body: { error: 'auth', reason: (e as Error).message } }; }
  const b = (await request.json().catch(() => null)) as { objects?: Obj[] } | null;
  const list = Array.isArray(b?.objects) ? b!.objects : null;
  if (!list || list.length > MAX_OBJECTS) return { status: 400, body: { error: 'objects' } };
  let written = 0, kept = 0, refused = 0;
  for (const o of list) {
    const store = BUCKETS.includes(o?.bucket) ? stores[o.bucket] : undefined;
    if (!store || !allowedKey(o.key) || typeof o.b64 !== 'string') { refused += 1; continue; }
    if (await store.head(o.key)) { kept += 1; continue; }
    await store.put(o.key, b64Bytes(o.b64), { httpMetadata: { contentType: typeof o.type === 'string' && o.type ? o.type : 'application/octet-stream' } });
    written += 1;
  }
  console.log(`impor from ${claims.repository}@${claims.ref}: written ${written}, kept ${kept}, refused ${refused}`);
  return { status: 200, body: { ok: true, written, kept, refused } };
}

/** PUT /api/impor/raw?bucket=MEDIA&key=… — one object as the raw request body (large media files, up to the request limit). */
export async function imporRaw(request: Request, stores: Partial<Record<Bucket, Store & { put(k: string, v: ReadableStream | null, o?: unknown): Promise<unknown> }>>, fetchImpl: typeof fetch = fetch): Promise<{ status: number; body: Record<string, unknown> }> {
  try { await verifyOidc((request.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, ''), fetchImpl); } catch (e) { return { status: 401, body: { error: 'auth', reason: (e as Error).message } }; }
  const url = new URL(request.url);
  const bucket = url.searchParams.get('bucket') as Bucket;
  const key = url.searchParams.get('key');
  const store = BUCKETS.includes(bucket) ? stores[bucket] : undefined;
  if (!store || !allowedKey(key)) return { status: 400, body: { error: 'key' } };
  if (await store.head(key)) return { status: 200, body: { ok: true, written: 0, kept: 1 } };
  await store.put(key, request.body, { httpMetadata: { contentType: request.headers.get('content-type') || 'application/octet-stream' } });
  return { status: 200, body: { ok: true, written: 1, kept: 0 } };
}
