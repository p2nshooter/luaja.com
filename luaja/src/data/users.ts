/** Akun member & admin di R2: dokumen per user + penjaga e-mail unik (create-once). Hanya hash sandi yang disimpan. */
import type { Store } from '../lib/store.ts';
import { invTs } from '../lib/store.ts';
import { hashPassword, newId, sha256Hex } from '../lib/crypto.ts';
import type { Course, Invoice, Plan, Role, Subs, User } from './model.ts';

export const userKey = (id: string) => `c/users/${id}.json`;
export const subsKey = (id: string) => `c/subs/${id}.json`;

export async function emailGuardKey(email: string): Promise<string> {
  return `u/email/${await sha256Hex(email.trim().toLowerCase())}`;
}

export async function findByEmail(store: Store, email: string): Promise<User | null> {
  const g = await store.get<{ id: string }>(await emailGuardKey(email));
  return g ? store.get<User>(userKey(g.id)) : null;
}

export const getUser = (store: Store, id: string) => store.get<User>(userKey(id));

export class EmailTakenError extends Error {}

export async function createUser(store: Store, input: { email: string; name: string; password: string; role?: Role; ui?: User['ui'] }): Promise<User> {
  const id = newId('usr');
  const email = input.email.trim().toLowerCase();
  const won = await store.createOnce(await emailGuardKey(email), { id });
  if (!won) throw new EmailTakenError('E-mail sudah terdaftar.');
  const user: User = {
    id,
    email,
    name: input.name.trim().slice(0, 80) || email.split('@')[0]!,
    role: input.role ?? 'member',
    pass: await hashPassword(input.password),
    sv: 1,
    createdAt: Date.now(),
    ...(input.ui ? { ui: input.ui } : {}),
  };
  await store.put(userKey(id), user);
  await store.createOnce(`i/users/${invTs(user.createdAt)}~${id}`, {}, { email, name: user.name, role: user.role });
  return user;
}

export async function updateUser(store: Store, id: string, fn: (u: User) => User | null): Promise<User | null> {
  return store.cas<User>(userKey(id), (cur) => (cur ? fn(cur) : null), 'Akun');
}

export const isAdmin = (u: User | null | undefined): boolean => Boolean(u && (u.role === 'owner' || u.role === 'admin'));

export async function getSubs(store: Store, userId: string): Promise<Subs> {
  return (await store.get<Subs>(subsKey(userId))) ?? {};
}

/** Akses ke sebuah bahasa: langganan aktif, atau admin. */
export function hasAccess(subs: Subs, course: Course, user: User | null, now = Date.now()): boolean {
  if (isAdmin(user)) return true;
  const s = subs[course];
  return Boolean(s && s.until > now);
}

/** Akses Pro (seluruh simulasi ujian penuh): level Pro atau Lengkap, atau langganan lama tanpa level (akses penuh). */
export function hasPro(subs: Subs, course: Course, user: User | null, now = Date.now()): boolean {
  if (isAdmin(user)) return true;
  const s = subs[course];
  return Boolean(s && s.until > now && s.plan !== 'standar');
}

const RANK: Record<Plan, number> = { standar: 1, pro: 2, lengkap: 3 };
/** Level yang berlaku setelah perpanjangan: level baru, kecuali level lama yang masih aktif lebih tinggi. */
export function mergePlan(prev: Plan | undefined, prevActive: boolean, next: Plan | undefined): Plan | undefined {
  if (!next) return undefined; // tagihan lama = akses penuh
  if (!prevActive) return next;
  if (!prev) return undefined; // langganan lama akses penuh yang masih aktif tetap penuh
  return RANK[prev] > RANK[next] ? prev : next;
}

/** Perpanjang langganan: dimulai dari sisa masa aktif bila masih aktif, kalau tidak dari sekarang. Idempoten per tagihan. */
export async function grantSubs(store: Store, userId: string, courses: Course[], days: number, tier: Subs[Course] extends infer S ? (S extends { tier: infer T } ? T : never) : never, invoiceId: string): Promise<Subs> {
  const now = Date.now();
  // Level layanan dan masa aktif dibaca dari tagihannya sendiri (bulanan 30 hari, tahunan 365 hari); tagihan lama
  // tanpa nilai itu memakai `days` dari pemanggil dan tetap akses penuh.
  const inv = await store.get<Invoice>(`c/invoices/${invoiceId}.json`);
  const span = inv?.days ?? days;
  const r = await store.cas<Subs>(subsKey(userId), (cur) => {
    const next: Subs = { ...(cur ?? {}) };
    for (const c of courses) {
      const prev = next[c];
      if (prev && prev.invoiceId === invoiceId) continue; // sudah diberikan oleh tagihan ini
      const active = Boolean(prev && prev.until > now);
      const base = active ? prev!.until : now;
      const plan = mergePlan(prev?.plan, active, inv?.plan);
      next[c] = { until: base + span * 86_400_000, tier, invoiceId, ...(plan ? { plan } : {}) };
    }
    return next;
  }, 'Langganan');
  return r ?? {};
}
