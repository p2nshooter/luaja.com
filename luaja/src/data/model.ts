/**
 * Model data luaja.com (docs/LUAJA-BLUEPRINT.md). Semua dokumen disimpan sebagai JSON di R2 (lib/store.ts).
 *
 * Kunci:
 *   k/site.json                       pengaturan & konten situs (teks beranda, FAQ, menu, SEO) — dinamis dari admin
 *   k/pricing.json                    harga, promo, masa aktif
 *   k/payment.json                    rekening tujuan (hanya tampil ke member yang punya tagihan)
 *   c/users/<id>.json                 akun;  u/email/<sha256>  penjaga e-mail unik
 *   c/subs/<userId>.json              langganan per member: { de?: until, en?: until, ja?: until }
 *   c/invoices/<id>.json              tagihan; i/inv-open/<urut>~<id> antrean admin; i/inv-user/<uid>/<urut>~<id>
 *   p/proof/<invoiceId>/<file>        bukti bayar & dokumen promo (privat)
 *   c/progress/<uid>/<lessonCode>.json progres pelajaran; c/vocab/<uid>/<lang>.json antrean kosakata (SRS)
 *   c/lessons/<code>.json             pelajaran yang diterbitkan dari admin (menimpa bawaan kode)
 *   c/books/<id>.json                 buku pustaka; b/<id>/<n>.json isi bab; t/<lang>/<hash>.json terjemahan kalimat
 *   c/videos/<id>.json                video + transkrip/kata kunci
 *   c/guides/<slug>.json              artikel panduan
 *   l/audit/<hari>/…                  jejak audit; l/events/<hari>/… kejadian (statistik dihitung dari sini)
 */

import type { Lang, Tri } from '../lib/i18n.ts';

/* ── bahasa yang diajarkan ───────────────────────────────────────────────── */

export type Course = 'de' | 'en' | 'ja';
export const COURSES: readonly Course[] = ['de', 'en', 'ja'];

export interface CourseMeta {
  code: Course;
  /** Nama Indonesia (bawaan), nama dalam tiga bahasa antarmuka, dan nama asli. */
  name: string;
  names: Tri;
  native: string;
  slug: string;
  /** Locale untuk suara peramban. */
  locale: string;
  flag: string;
  /** Jenjang berurutan. */
  levels: { id: string; name: string; sub: Tri; hours: Tri }[];
  accent: string;
}

export const COURSE_META: Record<Course, CourseMeta> = {
  de: {
    code: 'de', name: 'Bahasa Jerman', names: { id: 'Bahasa Jerman', en: 'German', ja: 'ドイツ語' }, native: 'Deutsch', slug: 'jerman', locale: 'de-DE', flag: 'de', accent: '#d61f26',
    levels: [
      { id: 'a1', name: 'A1', sub: { id: 'Anfänger · Pemula', en: 'Anfänger · Beginner', ja: 'Anfänger · 入門' }, hours: { id: '80–100 jam', en: '80–100 hours', ja: '80〜100時間' } },
      { id: 'a2', name: 'A2', sub: { id: 'Grundlegende Kenntnisse · Dasar', en: 'Grundlegende Kenntnisse · Elementary', ja: 'Grundlegende Kenntnisse · 基礎' }, hours: { id: '100–150 jam', en: '100–150 hours', ja: '100〜150時間' } },
      { id: 'b1', name: 'B1', sub: { id: 'Fortgeschrittene Sprachverwendung · Menengah', en: 'Fortgeschrittene Sprachverwendung · Intermediate', ja: 'Fortgeschrittene Sprachverwendung · 中級' }, hours: { id: '150–200 jam', en: '150–200 hours', ja: '150〜200時間' } },
      { id: 'b2', name: 'B2', sub: { id: 'Selbstständige Sprachverwendung · Menengah-atas', en: 'Selbstständige Sprachverwendung · Upper-intermediate', ja: 'Selbstständige Sprachverwendung · 中上級' }, hours: { id: '200–250 jam', en: '200–250 hours', ja: '200〜250時間' } },
      { id: 'c1', name: 'C1', sub: { id: 'Fachkundige Sprachkenntnisse · Mahir', en: 'Fachkundige Sprachkenntnisse · Advanced', ja: 'Fachkundige Sprachkenntnisse · 上級' }, hours: { id: '250–300 jam', en: '250–300 hours', ja: '250〜300時間' } },
      { id: 'c2', name: 'C2', sub: { id: 'Annähernd muttersprachlich · Nyaris penutur asli', en: 'Annähernd muttersprachlich · Near-native', ja: 'Annähernd muttersprachlich · ネイティブに近い' }, hours: { id: '300+ jam', en: '300+ hours', ja: '300時間以上' } },
    ],
  },
  en: {
    code: 'en', name: 'Bahasa Inggris', names: { id: 'Bahasa Inggris', en: 'English', ja: '英語' }, native: 'English', slug: 'inggris', locale: 'en-GB', flag: 'gb', accent: '#1746b8',
    levels: [
      { id: 'beginner', name: '01 Beginner', sub: { id: 'Pengenalan bahasa Inggris dari nol', en: 'English from zero', ja: 'ゼロから始める英語' }, hours: { id: '60–80 jam', en: '60–80 hours', ja: '60〜80時間' } },
      { id: 'elementary', name: '02 Elementary', sub: { id: 'Kosakata dan percakapan sederhana', en: 'Basic vocabulary and simple conversation', ja: '基本語彙と簡単な会話' }, hours: { id: '80–100 jam', en: '80–100 hours', ja: '80〜100時間' } },
      { id: 'pre-intermediate', name: '03 Pre-Intermediate', sub: { id: 'Mulai memahami percakapan dan teks', en: 'Understanding everyday conversation and texts', ja: '日常会話と文章の理解' }, hours: { id: '100–120 jam', en: '100–120 hours', ja: '100〜120時間' } },
      { id: 'intermediate', name: '04 Intermediate', sub: { id: 'Komunikasi sehari-hari lebih lancar', en: 'Fluent everyday communication', ja: 'より流暢な日常コミュニケーション' }, hours: { id: '120–150 jam', en: '120–150 hours', ja: '120〜150時間' } },
      { id: 'upper-intermediate', name: '05 Upper-Intermediate', sub: { id: 'Komunikasi kompleks dan profesional', en: 'Complex and professional communication', ja: '複雑で専門的なコミュニケーション' }, hours: { id: '150–200 jam', en: '150–200 hours', ja: '150〜200時間' } },
      { id: 'advanced', name: '06 Advanced', sub: { id: 'Bahasa Inggris tingkat lanjut', en: 'Advanced English', ja: '上級英語' }, hours: { id: '200–250 jam', en: '200–250 hours', ja: '200〜250時間' } },
      { id: 'proficiency', name: '07 Proficiency', sub: { id: 'Penguasaan bahasa tingkat sangat tinggi', en: 'Near-native mastery', ja: 'ネイティブに近い習熟' }, hours: { id: '250+ jam', en: '250+ hours', ja: '250時間以上' } },
    ],
  },
  ja: {
    code: 'ja', name: 'Bahasa Jepang', names: { id: 'Bahasa Jepang', en: 'Japanese', ja: '日本語' }, native: '日本語', slug: 'jepang', locale: 'ja-JP', flag: 'jp', accent: '#bc002d',
    levels: [
      { id: 'n5', name: 'N5', sub: { id: 'Dasar · hiragana, katakana, ±100 kanji', en: 'Basic · hiragana, katakana, ≈100 kanji', ja: '基礎 · ひらがな・カタカナ・漢字約100字' }, hours: { id: '150–200 jam', en: '150–200 hours', ja: '150〜200時間' } },
      { id: 'n4', name: 'N4', sub: { id: 'Percakapan sehari-hari · ±300 kanji', en: 'Everyday conversation · ≈300 kanji', ja: '日常会話 · 漢字約300字' }, hours: { id: '200–300 jam', en: '200–300 hours', ja: '200〜300時間' } },
      { id: 'n3', name: 'N3', sub: { id: 'Menengah · ±650 kanji', en: 'Intermediate · ≈650 kanji', ja: '中級 · 漢字約650字' }, hours: { id: '300–450 jam', en: '300–450 hours', ja: '300〜450時間' } },
      { id: 'n2', name: 'N2', sub: { id: 'Menengah-atas · ±1.000 kanji', en: 'Upper-intermediate · ≈1,000 kanji', ja: '中上級 · 漢字約1,000字' }, hours: { id: '450–600 jam', en: '450–600 hours', ja: '450〜600時間' } },
      { id: 'n1', name: 'N1', sub: { id: 'Mahir · ±2.000 kanji', en: 'Advanced · ≈2,000 kanji', ja: '上級 · 漢字約2,000字' }, hours: { id: '600+ jam', en: '600+ hours', ja: '600時間以上' } },
    ],
  },
};

export const courseBySlug = (slug: string): CourseMeta | undefined => COURSES.map((c) => COURSE_META[c]).find((m) => m.slug === slug);
/** Nama jalur dalam bahasa antarmuka. */
export const courseName = (L: Lang, c: Course): string => COURSE_META[c].names[L];

/* ── harga & promo ───────────────────────────────────────────────────────── */

export type Tier = 'umum' | 'pelajar' | 'juara';
/** Mata uang pembayaran (pemilik, 15 Nov 2026: „pastikan pembayaran menggunakan idr, yen dan USD serta PayPal“). */
export type Currency = 'IDR' | 'USD' | 'JPY';
export const CURRENCIES: readonly Currency[] = ['IDR', 'USD', 'JPY'];

/**
 * Kategori harga (umum / pelajar / juara). Sejak 25 Des 2026 (pemilik menyetujui empat level layanan) kategori memberi
 * potongan persen `discount` atas harga TAHUNAN level layanan. one/three/usd/jpy = harga lama (tagihan lama, uji).
 */
export interface TierPrice { one: number; three: number; label: string; note: string; requires: string | null; enabled: boolean; usd: { one: number; three: number }; jpy: { one: number; three: number }; discount: number }

/**
 * Level layanan (pemilik, 25 Des 2026): Gratis (tanpa akun berbayar) · Standar (1 bahasa: semua pelajaran, kosakata,
 * latihan soal, pustaka) · Pro (Standar + seluruh simulasi ujian penuh) · Lengkap (Pro untuk ketiga bahasa).
 */
export type Plan = 'standar' | 'pro' | 'lengkap';
export const PLANS: readonly Plan[] = ['standar', 'pro', 'lengkap'];
/** Masa bayar: bulanan atau tahunan. */
export type Period = 'bulan' | 'tahun';
export const PERIODS: readonly Period[] = ['bulan', 'tahun'];
export interface PlanPrice { month: number; year: number; usd: { month: number; year: number }; jpy: { month: number; year: number }; enabled: boolean }

export interface Pricing {
  /** Harga per tahun: one/three dalam Rupiah, usd/jpy dalam dolar AS dan yen (diatur pengelola). */
  tiers: Record<Tier, TierPrice>;
  /** Harga level layanan per bulan dan per tahun dalam tiga mata uang. */
  plans: Record<Plan, PlanPrice>;
  /** Masa aktif paket tahunan, hari. */
  days: number;
  /** Masa aktif paket bulanan, hari. */
  monthDays: number;
  updatedAt: number;
}

export const DEFAULT_PRICING: Pricing = {
  tiers: {
    // USD/JPY awal ≈ kurs Nov 2026 (Rp15.800/USD, Rp105/JPY), dibulatkan; pengelola bisa mengubah di Admin → Harga.
    umum: { one: 500_000, three: 1_300_000, usd: { one: 32, three: 82 }, jpy: { one: 4_800, three: 12_400 }, label: 'Umum', note: 'Untuk semua orang.', requires: null, enabled: true, discount: 0 },
    pelajar: { one: 350_000, three: 1_000_000, usd: { one: 22, three: 63 }, jpy: { one: 3_300, three: 9_500 }, label: 'Promo pelajar', note: 'Pelajar sampai kelas 12 / 3 SMK sederajat, dengan surat keterangan pelajar terbaru.', requires: 'Surat keterangan pelajar terbaru (foto/PDF)', enabled: true, discount: 30 },
    juara: { one: 200_000, three: 500_000, usd: { one: 13, three: 32 }, jpy: { one: 1_900, three: 4_800 }, label: 'Promo juara kelas', note: 'Juara 1, 2 atau 3 di kelas, dengan bukti juara kelas tahun berjalan saat mendaftar.', requires: 'Bukti juara kelas tahun ini (rapor/piagam, foto/PDF)', enabled: true, discount: 60 },
  },
  // Harga disetujui pemilik 25 Des 2026. USD/JPY ≈ kurs Des 2026 (Rp16.000/USD, Rp105/JPY), dibulatkan.
  plans: {
    standar: { month: 49_000, year: 399_000, usd: { month: 2.99, year: 24.99 }, jpy: { month: 480, year: 3_800 }, enabled: true },
    pro: { month: 79_000, year: 599_000, usd: { month: 4.99, year: 37.99 }, jpy: { month: 750, year: 5_700 }, enabled: true },
    lengkap: { month: 129_000, year: 999_000, usd: { month: 7.99, year: 62.99 }, jpy: { month: 1_200, year: 9_500 }, enabled: true },
  },
  days: 365,
  monthDays: 30,
  updatedAt: 0,
};

/** Bahasa yang dibuka sebuah level: Lengkap = ketiganya; Standar/Pro = satu bahasa pilihan. */
export function planCourses(plan: Plan, course: Course | null): Course[] {
  if (plan === 'lengkap') return [...COURSES];
  return course ? [course] : [];
}
/** Harga dasar level per bulan/tahun dalam satu mata uang. */
export function planUnit(p: Pricing, plan: Plan, cur: Currency): { month: number; year: number } {
  const x = p.plans[plan];
  return cur === 'USD' ? x.usd : cur === 'JPY' ? x.jpy : { month: x.month, year: x.year };
}
/** Bulatkan harga setelah potongan: Rupiah ke ribuan, yen ke puluhan, dolar ke sen. */
export function roundMoney(n: number, cur: Currency): number {
  if (cur === 'USD') return Math.round(n * 100) / 100;
  if (cur === 'JPY') return Math.round(n / 10) * 10;
  return Math.round(n / 1000) * 1000;
}
/** Potongan kategori hanya untuk paket tahunan (dokumen promo diperiksa sekali setahun); bulanan selalu harga umum. */
export function planAmount(p: Pricing, plan: Plan, period: Period, tier: Tier, cur: Currency = 'IDR'): number {
  const u = planUnit(p, plan, cur);
  if (period === 'bulan') return u.month;
  const d = Math.min(90, Math.max(0, p.tiers[tier]?.discount ?? 0));
  return d ? roundMoney(u.year * (1 - d / 100), cur) : u.year;
}
/** Hemat paket tahunan dibanding 12 × bulanan, persen dibulatkan. */
export function yearSaving(p: Pricing, plan: Plan): number {
  const x = p.plans[plan];
  return x.month > 0 ? Math.round((1 - x.year / (x.month * 12)) * 100) : 0;
}

/** Harga paket: 1 bahasa = harga satuan; 3 bahasa = harga paket; 2 bahasa = 2 × satuan (turunan, bisa diubah admin). */
export function unitPrices(t: TierPrice, cur: Currency): { one: number; three: number } {
  return cur === 'USD' ? t.usd : cur === 'JPY' ? t.jpy : { one: t.one, three: t.three };
}
export function priceFor(p: Pricing, tier: Tier, courses: Course[], cur: Currency = 'IDR'): number {
  const u = unitPrices(p.tiers[tier], cur);
  const n = new Set(courses).size;
  if (n >= 3) return u.three;
  return u.one * n;
}
/** Format uang menurut mata uangnya: Rp500.000 · US$32.00 · ¥4,800. */
export function money(n: number, cur: Currency): string {
  if (cur === 'USD') return `US$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  if (cur === 'JPY') return `¥${Math.round(n).toLocaleString('ja-JP')}`;
  return `Rp${Math.round(n).toLocaleString('id-ID')}`;
}

/* ── rekening ────────────────────────────────────────────────────────────── */

/**
 * Metode pembayaran manual (transfer bank domestik, SWIFT, dan layanan internasional seperti Wise/Payoneer/Revolut/Skrill).
 * Semuanya dikelola dari Admin → Metode bayar (tambah, ubah, hapus). Sebuah metode **hanya tampil** kepada member bila aktif
 * dan datanya lengkap — templat internasional yang belum diisi tetap tersembunyi. Bisnis ini bisa berpindah tangan tanpa
 * mengubah kode: semua rekening dan kredensial ada di R2, bukan di sini (nilai di bawah hanya bawaan awal).
 */
export type MethodKind = 'bank' | 'swift' | 'wise' | 'payoneer' | 'revolut' | 'skrill' | 'other';
export const METHOD_KINDS: Record<MethodKind, { label: string; account: string; holderRequired: boolean; hint: string }> = {
  bank: { label: 'Bank domestik', account: 'Nomor rekening', holderRequired: true, hint: 'Transfer antarbank di dalam negeri.' },
  swift: { label: 'Bank internasional (SWIFT)', account: 'Nomor rekening / IBAN', holderRequired: true, hint: 'Transfer internasional; isi SWIFT/BIC dan alamat bank.' },
  wise: { label: 'Wise', account: 'E-mail akun Wise atau detail rekening Wise', holderRequired: false, hint: 'Pembeli mengirim dari aplikasi Wise.' },
  payoneer: { label: 'Payoneer', account: 'E-mail akun Payoneer', holderRequired: false, hint: 'Permintaan/kiriman pembayaran Payoneer.' },
  revolut: { label: 'Revolut', account: 'Revtag (@nama) atau nomor telepon', holderRequired: false, hint: 'Kiriman antarpengguna Revolut.' },
  skrill: { label: 'Skrill', account: 'E-mail akun Skrill', holderRequired: false, hint: 'Kiriman dompet Skrill.' },
  other: { label: 'Lainnya', account: 'Nomor / alamat akun', holderRequired: false, hint: 'Metode lain dengan petunjuk sendiri.' },
};

export interface PayMethod {
  id: string;
  kind: MethodKind;
  /** Nama yang dilihat pembeli, mis. „SeaBank“, „BNI (USD)“, „Wise“. */
  name: string;
  /** Mata uang tagihan yang dilayani. */
  currencies: Currency[];
  /** Nomor rekening / IBAN / e-mail akun. */
  account: string;
  holder: string;
  /** Nama resmi bank (untuk SWIFT). */
  bankName: string;
  swift: string;
  code: string;
  address: string;
  /** Petunjuk tambahan (satu langkah per baris). */
  instructions: string;
  enabled: boolean;
}

export interface Payment {
  methods: PayMethod[];
  /** Catatan umum di bawah rekening. */
  note: string;
  whatsapp: string;
}

const pm = (o: Partial<PayMethod> & Pick<PayMethod, 'id' | 'kind' | 'name' | 'currencies'>): PayMethod => ({ account: '', holder: '', bankName: '', swift: '', code: '', address: '', instructions: '', enabled: false, ...o });
const BNI = { bankName: 'PT Bank Negara Indonesia (Persero) Tbk.', swift: 'BNINIDJA', code: '009', holder: 'YUSRON EFENDI', address: 'Jakarta, Indonesia' };

/** Templat layanan internasional: tersembunyi sampai pemilik mengisi akun dan menyalakannya. */
export const METHOD_TEMPLATES: PayMethod[] = [
  pm({ id: 'wise', kind: 'wise', name: 'Wise', currencies: ['USD', 'JPY', 'IDR'] }),
  pm({ id: 'payoneer', kind: 'payoneer', name: 'Payoneer', currencies: ['USD'] }),
  pm({ id: 'revolut', kind: 'revolut', name: 'Revolut', currencies: ['USD', 'JPY'] }),
  pm({ id: 'skrill', kind: 'skrill', name: 'Skrill', currencies: ['USD'] }),
];

/** Pemilik, 14–15 Nov 2026: SeaBank a.n. Yusron Efendi + BNI multimata uang (sama dengan ulyah.com). */
export const DEFAULT_PAYMENT: Payment = {
  methods: [
    pm({ id: 'seabank', kind: 'bank', name: 'SeaBank', currencies: ['IDR'], account: '901592737762', holder: 'Yusron Efendi', enabled: true }),
    pm({ id: 'bni-idr', kind: 'bank', name: 'BNI', currencies: ['IDR'], account: '2090571484', ...BNI, enabled: true }),
    pm({ id: 'bni-usd', kind: 'swift', name: 'BNI (USD)', currencies: ['USD'], account: '2090571495', ...BNI, enabled: true }),
    pm({ id: 'bni-jpy', kind: 'swift', name: 'BNI (JPY)', currencies: ['JPY'], account: '2090571564', ...BNI, enabled: true }),
    ...METHOD_TEMPLATES,
  ],
  note: 'Transfer tepat sesuai nominal tagihan, lalu unggah bukti transfer di portal.',
  whatsapp: '',
};

/** Tampil kepada member? Aktif + akun terisi (+ atas nama untuk bank/SWIFT, + SWIFT untuk transfer internasional). */
export function methodLive(m: PayMethod): boolean {
  if (!m.enabled || !m.account.trim() || !m.currencies.length) return false;
  if (METHOD_KINDS[m.kind]?.holderRequired && !m.holder.trim()) return false;
  if (m.kind === 'swift' && !m.swift.trim()) return false;
  return true;
}
export const methodsFor = (p: Payment, cur: Currency): PayMethod[] => p.methods.filter((m) => methodLive(m) && m.currencies.includes(cur));

/* ── akun & langganan ────────────────────────────────────────────────────── */

export type Role = 'owner' | 'admin' | 'member';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  pass: string;
  /** Versi sesi: naik = keluar dari semua perangkat. */
  sv: number;
  createdAt: number;
  lastLoginAt?: number;
  suspended?: boolean;
  /** Bahasa antarmuka pilihan. */
  ui?: Lang;
}

/** Masa aktif per bahasa (ms epoch). Akses = sekarang < until. */
/** plan kosong = langganan lama (sebelum level layanan) dan diperlakukan sebagai akses penuh (setara Pro). */
export type Subs = Partial<Record<Course, { until: number; tier: Tier; invoiceId: string; plan?: Plan }>>;

/* ── tagihan ─────────────────────────────────────────────────────────────── */

export type InvoiceStatus = 'unpaid' | 'review' | 'approved' | 'rejected' | 'cancelled';

export interface ProofFile {
  key: string;
  name: string;
  type: string;
  size: number;
  /** 'payment' bukti transfer · 'promo' surat pelajar / bukti juara */
  kind: 'payment' | 'promo';
  at: number;
}

export interface Invoice {
  id: string;
  /** Nomor tagihan yang dibaca manusia: LJ-2026-000123 */
  number: string;
  userId: string;
  courses: Course[];
  tier: Tier;
  /** Level layanan dan masa bayar (tagihan lama tanpa nilai ini = paket tahunan akses penuh). */
  plan?: Plan;
  period?: Period;
  /** Masa aktif tagihan ini, hari (tagihan lama tanpa nilai ini memakai Pricing.days). */
  days?: number;
  amount: number;
  /** Mata uang tagihan (tagihan lama tanpa nilai ini = IDR). */
  currency: Currency;
  /** Cara bayar yang terkonfirmasi. */
  method?: 'bank' | 'paypal' | 'stripe' | 'xendit' | 'midtrans';
  paypal?: { orderId: string; captureId?: string; mode: 'live' | 'sandbox'; payer?: string };
  /** Gerbang redirect (Stripe/Xendit/Midtrans): referensi pembayaran terakhir dan modenya. */
  gateway?: { id: 'stripe' | 'xendit' | 'midtrans'; ref: string; mode: 'live' | 'test'; payer?: string };
  paidAt?: number;
  status: InvoiceStatus;
  createdAt: number;
  /** Diisi saat bukti diunggah. */
  submittedAt?: number;
  decidedAt?: number;
  decidedBy?: string;
  reason?: string;
  files: ProofFile[];
  /** Tanggal mulai & akhir langganan setelah disetujui. */
  activeFrom?: number;
  activeUntil?: number;
  /** Catatan member saat mengunggah. */
  note?: string;
}

/* ── konten situs (dinamis dari admin) ───────────────────────────────────── */

export interface Faq {
  q: string;
  a: string;
}

/** Salinan beranda yang diterjemahkan manual per bahasa antarmuka (Inggris & Jepang). */
export interface SiteCopy {
  description: string;
  hero: { kicker: string; title: string; em: string; lead: string; cta: string; cta2: string };
  why: { title: string; items: { icon: string; title: string; text: string }[] };
  steps: { title: string; items: { n: string; title: string; text: string }[] };
  faq: Faq[];
}

export interface SiteContent extends SiteCopy {
  name: string;
  tagline: string;
  slogan: string;
  /** Kalimat sapaan yang berganti di hero: bahasa, teks, terjemahan tiga bahasa. */
  greetings: { lang: Course; text: string; tr: Tri }[];
  contact: { email: string; whatsapp: string; address: string };
  social: { youtube?: string; instagram?: string; tiktok?: string; facebook?: string };
  /** Teks halaman wajib dalam Markdown; kunci `<slug>` (Indonesia), `<slug>.en`, `<slug>.ja`. */
  pages: Record<string, { title: string; body: string; updated: string }>;
  /** Terjemahan manual salinan beranda. Pemilik, 15 Nov 2026: „jgn gunakan autotranslate, wajib di translate manual“. */
  i18n: { en: SiteCopy; ja: SiteCopy };
  adsEnabled: boolean;
  updatedAt: number;
}

/** Konten situs dalam bahasa antarmuka L (Indonesia = teks utama; en/ja dari terjemahan manual). */
export function siteFor(site: SiteContent, L: Lang): SiteContent {
  if (L === 'id') return site;
  const c = site.i18n?.[L];
  return c ? { ...site, description: c.description, hero: c.hero, why: c.why, steps: c.steps, faq: c.faq } : site;
}

const WHY_ICONS = ['tangga', 'suara', 'buku', 'ujian', 'kartu', 'ujian'];
const why = (title: string, items: [string, string][]) => ({ title, items: items.map(([t, x], i) => ({ icon: WHY_ICONS[i]!, title: t, text: x })) });
const steps = (title: string, items: [string, string][]) => ({ title, items: items.map(([t, x], i) => ({ n: String(i + 1), title: t, text: x })) });
const faq = (items: [string, string][]): Faq[] => items.map(([q, a]) => ({ q, a }));

const COPY_ID: SiteCopy = {
  description:
    'LUAJA adalah kursus online bahasa Jerman, Inggris dan Jepang untuk penutur Indonesia: pelajaran interaktif berurutan dari nol dengan penjelasan Indonesia dan audio berlogat asli, serta bank latihan soal format Goethe, Cambridge, TOEFL, IELTS dan JLPT lengkap dengan kunci, pembahasan dan prediksi nilai.',
  hero: {
    kicker: 'Jerman · Inggris · Jepang · TOEFL · IELTS',
    title: 'Belajar bahasa tanpa batas,',
    em: 'satu langkah yang runtut setiap hari.',
    lead: 'Jalur A1–C2, Beginner–Proficiency dan N5–N1 yang diterbitkan bertahap: pelajaran interaktif sepuluh langkah dengan penjelasan Indonesia dan audio berlogat asli, ditambah bank ratusan soal format ujian resmi dengan kunci jawaban, pembahasan dan prediksi nilai.',
    cta: 'Ikuti pelajaran gratis',
    cta2: 'Lihat harga & promo',
  },
  why: why('Mengapa LUAJA berbeda', [
    ['Satu jalur yang runtut', 'Jenjang → modul → pelajaran → langkah. Pelajaran berikutnya terbuka setelah kuis ≥ 80 %, sehingga fondasi selalu kokoh.'],
    ['Audio berlogat asli di setiap baris', 'Setiap dialog, kalimat dan kosakata dibacakan dengan suara digital berlogat Jerman, Inggris atau Jepang dari perangkat Anda; dapat diperlambat hingga 0,8×.'],
    ['Bank latihan soal format ujian', 'Ratusan soal mengikuti format Goethe-Zertifikat, Cambridge, TOEFL ITP, IELTS dan JLPT — disusun per jenjang, dari simulasi hingga seri penguatan.'],
    ['Kunci dibuka setelah selesai', 'Kunci jawaban dan pembahasan terbuka setelah seluruh soal dikumpulkan — melatih kejujuran dan ketelitian seperti ujian sungguhan.'],
    ['Prediksi nilai & laporan', 'Setiap hasil dikonversi ke skala ujian sebenarnya — Goethe 0–100, TOEFL ITP, IELTS band, JLPT — dan laporannya dapat diunduh.'],
    ['Persiapan TOEFL & IELTS termasuk', 'Paket Bahasa Inggris mencakup latihan TOEFL ITP dan IELTS Academic dengan kunci, pembahasan dan prediksi skor.'],
  ]),
  steps: steps('Cara mulai', [
    ['Ikuti pelajaran gratis', 'Pelajaran pertama setiap jalur terbuka untuk semua, tanpa registrasi.'],
    ['Pilih level & bahasa', 'Standar atau Pro untuk satu bahasa, atau Lengkap untuk ketiganya; bayar bulanan atau tahunan dalam IDR, USD atau JPY. Pelajar dan juara kelas memperoleh potongan paket tahunan.'],
    ['Bayar & mulai belajar', 'Bayar otomatis (PayPal, kartu, QRIS/VA bila tersedia) dan akses terbuka seketika, atau transfer bank lalu unggah bukti. Akses berjalan 30 hari (bulanan) atau 365 hari (tahunan).'],
  ]),
  faq: faq([
    ['Apakah sesuai untuk pemula yang benar-benar dari nol?', 'Ya. Jenjang pertama setiap bahasa (A1, Beginner, N5) dimulai dari alfabet, bunyi dan sapaan, dengan penjelasan berbahasa Indonesia pada setiap langkah.'],
    ['Materi apa yang sudah tersedia sekarang?', 'Modul pertama Jerman A1, Inggris Beginner dan Jepang N5 (masing-masing lima pelajaran sepuluh langkah) serta bank latihan soal: Goethe A1–B1, Cambridge A1–A2, TOEFL ITP, IELTS Academic Reading, JLPT N5–N4 dan seri penguatan. Modul dan jenjang berikutnya terbit bertahap; jumlah terkini selalu tampil di halaman jalur dan latihan.'],
    ['Apa beda Standar, Pro dan Lengkap?', 'Standar membuka seluruh pelajaran, kosakata, latihan soal berkunci dan pustaka satu bahasa. Pro menambahkan seluruh simulasi ujian penuh berformat resmi (Goethe, TOEFL, IELTS, JLPT) dengan prediksi nilai. Lengkap adalah Pro untuk Jerman, Inggris dan Jepang sekaligus. Materi baru yang terbit selama masa aktif ikut terbuka.'],
    ['Bagaimana cara membayar?', 'Pilih level dan masa bayar di portal, lalu tagihan menampilkan semua cara bayar yang tersedia: pembayaran otomatis (PayPal, kartu, QRIS/VA bila aktif) membuka akses seketika; transfer bank diikuti unggah bukti dan akses terbuka setelah terverifikasi. Pembayaran dapat dalam IDR, USD atau JPY dan setiap tagihan memiliki invoice. Langganan tidak diperpanjang otomatis.'],
    ['Bagaimana memperoleh harga pelajar atau juara kelas?', 'Pilih paket tahunan dan kategori yang sesuai saat memesan, lalu unggah surat keterangan pelajar terbaru atau bukti juara kelas tahun berjalan bersama bukti pembayaran. Potongan 30% (pelajar) dan 60% (juara kelas) berlaku untuk paket tahunan; perpanjangan memerlukan dokumen terbaru.'],
    ['Bagaimana latihan soal dinilai?', 'Jawab seluruh soal dalam satu paket, lalu kumpulkan. Sistem menampilkan nilai, kunci jawaban, pembahasan berbahasa Indonesia dan prediksi nilai pada skala ujian sebenarnya. Laporan latihan dapat diunduh dan, bagi member, tersimpan di portal.'],
    ['Dari mana suara pelafalannya?', 'Suara dihasilkan mesin suara perangkat Anda (Web Speech) dengan logat Jerman, Inggris atau Jepang; kualitasnya bergantung pada suara yang terpasang di perangkat. Di Chrome, Edge dan Safari modern hasilnya jernih dan dapat diperlambat.'],
    ['Apakah tersedia aplikasi ponsel?', 'LUAJA dapat dipasang sebagai aplikasi dari peramban ponsel (ketuk „Pasang aplikasi“). Pelajaran yang pernah dibuka tetap dapat dibaca saat koneksi terbatas.'],
  ]),
};

const COPY_EN: SiteCopy = {
  description:
    'LUAJA is an online German, English and Japanese course built for Indonesian speakers: ordered interactive lessons from zero with native-accent audio, plus a bank of Goethe, Cambridge, TOEFL, IELTS and JLPT-format practice tests with answer keys, explanations and predicted scores. Interface in Indonesian, English and Japanese; lesson explanations are currently in Indonesian.',
  hero: {
    kicker: 'German · English · Japanese · TOEFL · IELTS',
    title: 'Learn languages without limits,',
    em: 'one well-ordered step every day.',
    lead: 'A1–C2, Beginner–Proficiency and N5–N1 paths published step by step: ten-step interactive lessons with native-accent audio, plus hundreds of official-format practice questions with answer keys, explanations and predicted scores. Explanations are currently written in Indonesian.',
    cta: 'Take a free lesson',
    cta2: 'See pricing & offers',
  },
  why: why('Why LUAJA is different', [
    ['One well-ordered path', 'Level → module → lesson → step. The next lesson unlocks after a quiz score of ≥ 80 %, so your foundation is always solid.'],
    ['Native-accent audio on every line', 'Every dialogue, sentence and word is read by your device\'s speech engine with a German, English or Japanese accent; slow it down to 0.8×.'],
    ['Exam-format practice bank', 'Hundreds of questions follow the Goethe-Zertifikat, Cambridge, TOEFL ITP, IELTS and JLPT formats — organised by level, from mock exams to reinforcement series.'],
    ['Keys open when you finish', 'Answer keys and explanations open only after every question is submitted — training honesty and care, just like a real exam.'],
    ['Predicted scores & reports', 'Every result is converted to the real exam scale — Goethe 0–100, TOEFL ITP, IELTS band, JLPT — and the report can be downloaded.'],
    ['TOEFL & IELTS preparation included', 'The English plan includes TOEFL ITP and IELTS Academic practice with keys, explanations and predicted scores.'],
  ]),
  steps: steps('How to start', [
    ['Take a free lesson', 'The first lesson of every path is open to everyone, no registration.'],
    ['Choose a level & language', 'Standard or Pro for one language, or Complete for all three; pay monthly or yearly in IDR, USD or JPY. Students and class champions get a discount on yearly plans.'],
    ['Pay & start learning', 'Pay instantly (PayPal, card, QRIS/VA where available) and access opens at once, or transfer by bank and upload proof. Access runs for 30 days (monthly) or 365 days (yearly).'],
  ]),
  faq: faq([
    ['Is it suitable for complete beginners?', 'Yes. The first level of every language (A1, Beginner, N5) starts with the alphabet, sounds and greetings, with an explanation at every step.'],
    ['What language are the explanations in?', 'Lesson explanations, translations and answer discussions are currently written in Indonesian, the language of our core audience. The interface, portal, pricing and payments are available in English and Japanese; English and Japanese explanations are being prepared.'],
    ['What is available right now?', 'The first module of German A1, English Beginner and Japanese N5 (five ten-step lessons each) and the practice bank: Goethe A1–B1, Cambridge A1–A2, TOEFL ITP, IELTS Academic Reading, JLPT N5–N4 plus reinforcement series. Further modules and levels are published in stages; current counts always show on the path and practice pages.'],
    ['How do Standard, Pro and Complete differ?', 'Standard opens every lesson, vocabulary list, practice set with answer keys and the library for one language. Pro adds every full official-format mock exam (Goethe, TOEFL, IELTS, JLPT) with predicted scores. Complete is Pro for German, English and Japanese together. New material published during your plan opens too.'],
    ['How do I pay?', 'Choose a level and billing period in the portal; the invoice then shows every available method: instant payment (PayPal, card, QRIS/VA where active) opens access immediately; a bank transfer followed by an uploaded proof opens access once verified. Pay in IDR, USD or JPY; every invoice has a downloadable document. Plans do not renew automatically.'],
    ['How do I get the student or class-champion price?', 'Choose a yearly plan and the matching category when ordering, then upload a current student certificate or this year\'s class-ranking proof together with your payment proof. The 30 % (student) and 60 % (class champion) discounts apply to yearly plans; renewals need fresh documents.'],
    ['How are practice tests graded?', 'Answer every question in a set and submit. You then see your score, the answer key, explanations (in Indonesian) and a predicted score on the real exam scale. Reports can be downloaded and, for members, are saved in the portal.'],
    ['Where does the pronunciation audio come from?', 'Audio is produced by your device\'s speech engine (Web Speech) with a German, English or Japanese accent; quality depends on the voices installed on your device. Modern Chrome, Edge and Safari sound clear and can be slowed down.'],
    ['Is there a mobile app?', 'LUAJA can be installed as an app from your phone\'s browser (tap “Install app”). Lessons you have opened remain readable with a limited connection.'],
  ]),
};

const COPY_JA: SiteCopy = {
  description:
    'LUAJAはインドネシア語話者向けに作られたドイツ語・英語・日本語のオンライン講座です。ゼロから順を追って学ぶインタラクティブなレッスンとネイティブ発音の音声、Goethe・Cambridge・TOEFL・IELTS・JLPT形式の模擬問題（解答・解説・予想スコア付き）。表示はインドネシア語・英語・日本語に対応。レッスンの解説は現在インドネシア語です。',
  hero: {
    kicker: 'ドイツ語 · 英語 · 日本語 · TOEFL · IELTS',
    title: '限界なく言葉を学ぶ、',
    em: '毎日ひとつ、順を追って。',
    lead: 'A1〜C2、Beginner〜Proficiency、N5〜N1のコースを段階的に公開中。ネイティブ発音の音声付き10ステップのインタラクティブなレッスンと、本番形式の数百問の模擬問題（解答・解説・予想スコア付き）。解説は現在インドネシア語で書かれています。',
    cta: '無料レッスンを受ける',
    cta2: '料金と割引を見る',
  },
  why: why('LUAJAが違う理由', [
    ['順序立てたひとつの道', 'レベル → モジュール → レッスン → ステップ。クイズで80％以上を取ると次のレッスンが開くので、土台が常にしっかりします。'],
    ['すべての行にネイティブ発音の音声', '会話・文・単語はお使いの端末の音声エンジンがドイツ語・英語・日本語のアクセントで読み上げます。0.8倍速にもできます。'],
    ['本番形式の模擬問題バンク', 'Goethe-Zertifikat、Cambridge、TOEFL ITP、IELTS、JLPTの形式に沿った数百問。レベル別に、模擬試験から強化シリーズまで。'],
    ['終わってから開く解答', '解答と解説は全問を提出した後にだけ開きます。本番と同じように、誠実さと注意深さが身につきます。'],
    ['予想スコアとレポート', '結果はGoethe 0〜100、TOEFL ITP、IELTSバンド、JLPTなど実際の試験スケールに換算され、レポートをダウンロードできます。'],
    ['TOEFL・IELTS対策込み', '英語プランにはTOEFL ITPとIELTS Academicの練習（解答・解説・予想スコア付き）が含まれます。'],
  ]),
  steps: steps('始め方', [
    ['無料レッスンを受ける', '各コースの最初のレッスンは登録不要で誰でも受講できます。'],
    ['レベルと言語を選ぶ', '1言語ならスタンダードかプロ、3言語ならコンプリート。月額または年額で、IDR・USD・JPYで支払えます。学生と学年上位者は年額プランが割引になります。'],
    ['支払って学習開始', '自動決済（PayPal、カード、利用可能な場合はQRIS/VA）ならすぐに利用開始。銀行振込の場合は証明をアップロード。利用期間は月額30日、年額365日です。'],
  ]),
  faq: faq([
    ['まったくの初心者でも大丈夫ですか？', 'はい。各言語の最初のレベル（A1、Beginner、N5）はアルファベット、発音、あいさつから始まり、各ステップに解説が付きます。'],
    ['解説は何語ですか？', 'レッスンの解説・訳・答えの説明は、主な受講者に合わせて現在インドネシア語で書かれています。表示、ポータル、料金、支払いは英語と日本語に対応しており、英語・日本語の解説は準備中です。'],
    ['今利用できる教材は？', 'ドイツ語A1・英語Beginner・日本語N5の最初のモジュール（各10ステップのレッスン5回）と模擬問題バンク（Goethe A1〜B1、Cambridge A1〜A2、TOEFL ITP、IELTS Academic Reading、JLPT N5〜N4、強化シリーズ）。以降のモジュールとレベルは順次公開され、最新の数はコースと模擬問題のページに表示されます。'],
    ['スタンダード・プロ・コンプリートの違いは？', 'スタンダードは1言語のレッスン、語彙、解答付き模擬問題、ライブラリをすべて利用できます。プロはさらに公式形式の本番模試（Goethe、TOEFL、IELTS、JLPT）を予想スコア付きですべて受けられます。コンプリートはドイツ語・英語・日本語の3言語すべてのプロです。期間中に公開される新しい教材も含まれます。'],
    ['支払い方法は？', 'ポータルでレベルと支払い期間を選ぶと、請求書に利用できる支払い方法が表示されます。自動決済（PayPal、カード、有効な場合はQRIS/VA）ならすぐに利用開始。銀行振込は証明をアップロードし、確認後に利用開始。IDR・USD・JPYで支払え、請求書ごとに書類をダウンロードできます。自動更新はありません。'],
    ['学生割引・学年上位者割引を受けるには？', '注文時に年額プランと該当する区分を選び、最新の在学証明書または今年度のクラス順位の証明を支払い証明と一緒にアップロードしてください。学生30％・学年上位者60％の割引は年額プランに適用され、更新時には新しい書類が必要です。'],
    ['模擬問題はどう採点されますか？', 'セットの全問に答えて提出すると、得点、解答、解説（インドネシア語）、実際の試験スケールでの予想スコアが表示されます。レポートはダウンロードでき、会員はポータルに保存されます。'],
    ['発音の音声はどこから？', '音声はお使いの端末の音声エンジン（Web Speech）がドイツ語・英語・日本語のアクセントで生成します。品質は端末にインストールされた音声に依存し、最新のChrome・Edge・Safariでは明瞭で、速度も落とせます。'],
    ['スマートフォンアプリはありますか？', 'LUAJAはスマートフォンのブラウザからアプリとしてインストールできます（「アプリをインストール」をタップ）。一度開いたレッスンは通信が不安定でも読めます。'],
  ]),
};

export const DEFAULT_SITE: SiteContent = {
  name: 'LUAJA',
  tagline: 'Learning Universal for Achievement, Journey & Advancement',
  slogan: 'Learn Without Limits.',
  ...COPY_ID,
  greetings: [
    { lang: 'de', text: 'Hallo! Schön, dich kennenzulernen.', tr: { id: 'Halo! Senang berkenalan denganmu.', en: 'Hello! Nice to meet you.', ja: 'こんにちは！はじめまして。' } },
    { lang: 'en', text: 'Hello! Nice to meet you.', tr: { id: 'Halo! Senang bertemu denganmu.', en: 'Hello! Nice to meet you.', ja: 'こんにちは！はじめまして。' } },
    { lang: 'ja', text: 'こんにちは！はじめまして。', tr: { id: 'Halo! Senang berkenalan.', en: 'Hello! Nice to meet you.', ja: 'こんにちは！はじめまして。' } },
  ],
  contact: { email: 'halo@luaja.com', whatsapp: '', address: 'Indonesia' },
  social: {},
  pages: {},
  i18n: { en: COPY_EN, ja: COPY_JA },
  adsEnabled: true,
  updatedAt: 0,
};
