import { test } from 'node:test';
import assert from 'node:assert/strict';
import { impor, verifyOidc, AUDIENCE, SENDER_REPO } from '../src/lib/impor.ts';

const b64u = (b: ArrayBuffer | string) => Buffer.from(typeof b === 'string' ? b : new Uint8Array(b)).toString('base64url');
async function signer() {
  const kp = (await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify'])) as CryptoKeyPair;
  const jwk = { ...(await crypto.subtle.exportKey('jwk', kp.publicKey)), kid: 'k1' };
  const fetchImpl = (async () => ({ json: async () => ({ keys: [jwk] }) })) as unknown as typeof fetch;
  const token = async (c: object) => {
    const h = b64u(JSON.stringify({ alg: 'RS256', kid: 'k1' })), p = b64u(JSON.stringify(c));
    return `${h}.${p}.${b64u(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', kp.privateKey, new TextEncoder().encode(`${h}.${p}`)))}`;
  };
  return { fetchImpl, token };
}
const now = Math.floor(Date.now() / 1000);
const good = { iss: 'https://token.actions.githubusercontent.com', aud: AUDIENCE, repository: SENDER_REPO, ref: 'refs/heads/x', event_name: 'push', iat: now, exp: now + 300 };

test('impor: only an OIDC token of the sender repository, from a push or manual run, is accepted', async () => {
  const { fetchImpl, token } = await signer();
  assert.equal((await verifyOidc(await token(good), fetchImpl)).repository, SENDER_REPO);
  await assert.rejects(verifyOidc(await token({ ...good, repository: 'someone/ulyah.com' }), fetchImpl), /repository/);
  await assert.rejects(verifyOidc(await token({ ...good, event_name: 'pull_request' }), fetchImpl), /event/);
  await assert.rejects(verifyOidc(await token({ ...good, exp: now - 5 }), fetchImpl), /exp/);
  await assert.rejects(verifyOidc(await token({ ...good, aud: 'x' }), fetchImpl), /aud/);
  const other = await signer();
  await assert.rejects(verifyOidc(await other.token(good), fetchImpl), /sig/);
});

test('impor: writes new objects, never overwrites, refuses unknown buckets and bad keys', async () => {
  const { fetchImpl, token } = await signer();
  const mk = () => { const m = new Map<string, string>(); return { m, head: async (k: string) => (m.has(k) ? {} : null), put: async (k: string, v: Uint8Array) => { m.set(k, Buffer.from(v).toString()); } }; };
  const DATA = mk(); DATA.m.set('users/a.json', 'new-site');
  const MEDIA = mk();
  const objects = [
    { bucket: 'DATA', key: 'users/a.json', b64: Buffer.from('old').toString('base64') },
    { bucket: 'DATA', key: 'users/b.json', b64: Buffer.from('{"b":1}').toString('base64') },
    { bucket: 'MEDIA', key: 'img/x.png', b64: Buffer.from('png').toString('base64'), type: 'image/png' },
    { bucket: 'OTHER', key: 'x', b64: 'eA==' },
    { bucket: 'DATA', key: '../x', b64: 'eA==' },
  ];
  const req = new Request('https://luaja.com/api/impor', { method: 'POST', headers: { authorization: `Bearer ${await token(good)}` }, body: JSON.stringify({ objects }) });
  const r = await impor(req, { DATA, MEDIA }, fetchImpl);
  assert.deepEqual(r.body, { ok: true, written: 2, kept: 1, refused: 2 });
  assert.equal(DATA.m.get('users/a.json'), 'new-site');
  assert.equal(DATA.m.get('users/b.json'), '{"b":1}');
  const bad = new Request('https://luaja.com/api/impor', { method: 'POST', headers: { authorization: 'Bearer a.b.c' }, body: '{}' });
  assert.equal((await impor(bad, { DATA }, fetchImpl)).status, 401);
});

test('impor raw: one object as the request body, never overwrites', async () => {
  const { imporRaw } = await import('../src/lib/impor.ts');
  const { fetchImpl, token } = await signer();
  const m = new Map<string, string>();
  const MEDIA = { head: async (k: string) => (m.has(k) ? {} : null), put: async (k: string, v: ReadableStream | null) => { m.set(k, await new Response(v).text()); } };
  const mk = async (key: string) => new Request(`https://luaja.com/api/impor/raw?bucket=MEDIA&key=${encodeURIComponent(key)}`, { method: 'PUT', headers: { authorization: `Bearer ${await token(good)}`, 'content-type': 'audio/mpeg' }, body: 'bytes' });
  assert.deepEqual((await imporRaw(await mk('audio/a.mp3'), { MEDIA } as never, fetchImpl)).body, { ok: true, written: 1, kept: 0 });
  assert.equal(m.get('audio/a.mp3'), 'bytes');
  assert.deepEqual((await imporRaw(await mk('audio/a.mp3'), { MEDIA } as never, fetchImpl)).body, { ok: true, written: 0, kept: 1 });
  assert.equal((await imporRaw(await mk('../x'), { MEDIA } as never, fetchImpl)).status, 400);
});
