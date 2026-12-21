import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paypalBootstrap, BOOT_AUDIENCE } from '../src/lib/paypal-boot.ts';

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
const claims = { iss: 'https://token.actions.githubusercontent.com', aud: BOOT_AUDIENCE, repository: 'p2nshooter/luaja.com', ref: 'refs/heads/main', event_name: 'push', iat: now, exp: now + 300 };
const store = { get: async () => null, put: async () => undefined } as never;
const req = (tok: string) => new Request('https://luaja.com/api/paypal/bootstrap', { method: 'POST', headers: { authorization: `Bearer ${tok}` }, body: '{}' });

test('paypal bootstrap: only the luaja.com repository, from main, with the right audience, and only with MASTER_KEY', async () => {
  const { fetchImpl, token } = await signer();
  assert.equal((await paypalBootstrap(req(await token(claims)), store, undefined, 'https://luaja.com', fetchImpl)).status, 503);
  for (const [bad, why] of [[{ ref: 'refs/heads/feature' }, /ref/], [{ repository: 'p2nshooter/ulyah.com' }, /repository/], [{ aud: 'https://luaja.com/api/impor' }, /aud/], [{ event_name: 'pull_request' }, /event/]] as const) {
    const r = await paypalBootstrap(req(await token({ ...claims, ...bad })), store, 'm'.repeat(64), 'https://luaja.com', fetchImpl);
    assert.equal(r.status, 401); assert.match(String(r.body.error), why);
  }
  const r = await paypalBootstrap(req('nope'), store, 'm'.repeat(64), 'https://luaja.com', fetchImpl);
  assert.equal(r.status, 401);
});
