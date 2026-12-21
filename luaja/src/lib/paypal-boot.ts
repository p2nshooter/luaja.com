/**
 * PayPal from the repository's own secrets: the deploy workflow of p2nshooter/luaja.com (main branch only) POSTs the
 * live and sandbox Client ID + Secret here over HTTPS, proved by a GitHub Actions OIDC token — no shared secret. They are
 * sealed with MASTER_KEY and stored exactly as the admin form stores them, then checked with PayPal; for every mode
 * PayPal accepts and that has no webhook yet, the webhook is registered. A mode the owner already filled in the admin
 * is never overwritten — unless its secret can no longer be opened with this server's MASTER_KEY (data copied from the
 * old Cloudflare account was sealed with the old key), in which case it is replaced like an empty one.
 * The answer holds only yes/no facts, never a secret.
 */
import type { Store } from './store.ts';
import { verifyOidc } from './impor.ts';
import { unseal } from './crypto.ts';
import { diagnosa, getPaypalConfig, periksaBentuk, registerWebhook, savePaypalConfig, PaypalError, type PaypalMode } from '../data/paypal.ts';

export const BOOT_AUDIENCE = 'https://luaja.com/api/paypal/bootstrap';
const MODES = ['live', 'sandbox'] as const;
type Creds = { clientId?: string; secret?: string };

const opens = async (master: string, sealed: unknown, m: PaypalMode) => {
  try { await unseal<string>(master, sealed as never, `paypal-${m}`); return true; } catch { return false; }
};

export async function paypalBootstrap(request: Request, store: Store, master: string | undefined, origin: string, fetchImpl: typeof fetch = fetch): Promise<{ status: number; body: Record<string, unknown> }> {
  if (!master) return { status: 503, body: { ok: false, error: 'MASTER_KEY missing' } };
  const auth = request.headers.get('authorization') ?? '';
  try { await verifyOidc(auth.replace(/^Bearer\s+/i, ''), fetchImpl, Date.now(), { aud: BOOT_AUDIENCE, repo: 'p2nshooter/luaja.com', ref: 'refs/heads/main' }); }
  catch (e) { return { status: 401, body: { ok: false, error: `oidc: ${(e as Error).message}` } }; }
  let body: Partial<Record<PaypalMode, Creds>>;
  try { body = (await request.json()) as typeof body; } catch { return { status: 400, body: { ok: false, error: 'json' } }; }

  let cfg = await getPaypalConfig(store);
  const filled: PaypalMode[] = [];
  const kept: PaypalMode[] = [];
  const next = (m: PaypalMode) => ({ clientId: cfg[m].clientId, secret: '', webhookId: cfg[m].webhookId });
  const plan = { live: next('live'), sandbox: next('sandbox') };
  for (const m of MODES) {
    const v = { clientId: String(body[m]?.clientId ?? '').replace(/\s+/g, ''), secret: String(body[m]?.secret ?? '').replace(/\s+/g, '') };
    if (!v.clientId || !v.secret) continue;
    if (cfg[m].clientId && cfg[m].secret && (await opens(master, cfg[m].secret, m))) { kept.push(m); continue; } // the owner's own entry wins
    const bad = periksaBentuk(m, v.clientId, v.secret);
    if (bad) return { status: 422, body: { ok: false, error: `${m}: ${bad}` } };
    plan[m] = { clientId: v.clientId, secret: v.secret, webhookId: '' };
    filled.push(m);
  }
  if (filled.length) cfg = await savePaypalConfig(store, master, { enabled: cfg.enabled, mode: cfg.mode, ...plan });

  const checks = await diagnosa(cfg, master);
  const result: Record<string, { accepted: boolean; webhook: boolean; note?: string }> = {};
  for (const d of checks) {
    result[d.mode] = { accepted: d.ok, webhook: Boolean(cfg[d.mode].webhookId) };
    if (!d.ok) { if (cfg[d.mode].clientId) result[d.mode].note = d.pesan; continue; }
    if (cfg[d.mode].webhookId) continue;
    try {
      const id = await registerWebhook(cfg, master, `${origin}/api/paypal/webhook`, d.mode);
      const keep = (m: PaypalMode) => ({ clientId: cfg[m].clientId, secret: '', webhookId: m === d.mode ? id : cfg[m].webhookId });
      cfg = await savePaypalConfig(store, master, { enabled: cfg.enabled, mode: cfg.mode, live: keep('live'), sandbox: keep('sandbox') });
      result[d.mode].webhook = true;
    } catch (err) { result[d.mode].note = err instanceof PaypalError ? err.message : 'PayPal could not be reached.'; }
  }
  // First setup only (nothing was configured before): switch PayPal on in the mode PayPal accepted, live first.
  if (filled.length && !cfg.enabled && !kept.length) {
    const mode: PaypalMode | null = result.live?.accepted ? 'live' : result.sandbox?.accepted ? 'sandbox' : null;
    if (mode) {
      const keep = (m: PaypalMode) => ({ clientId: cfg[m].clientId, secret: '', webhookId: cfg[m].webhookId });
      cfg = await savePaypalConfig(store, master, { enabled: true, mode, live: keep('live'), sandbox: keep('sandbox') });
    }
  }
  console.log(`paypal bootstrap: filled ${filled.join(',') || '-'}, kept ${kept.join(',') || '-'}, mode ${cfg.mode}, enabled ${cfg.enabled}`);
  return { status: 200, body: { ok: true, filled, kept, mode: cfg.mode, enabled: cfg.enabled, result } };
}
