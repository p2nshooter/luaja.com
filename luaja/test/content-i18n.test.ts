/* Terjemahan teks katalog (judul, keterangan paket, format simulasi, pustaka) untuk antarmuka EN & JA. Jalankan: npm test */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OUTLINE, MODULES, LESSONS } from '../src/course/index.ts';
import { SETS } from '../src/practice/index.ts';
import { EXAMS } from '../src/exam/specs.ts';
import { BOOKS } from '../src/library/catalog.gen.ts';
import { ctr } from '../src/lib/content-i18n.ts';

/** Kata yang menandai kalimat Indonesia (kata utuh). */
const ID_WORDS = /\b(dan|dengan|yang|untuk|dari|karya|bacaan|kalimat|kosakata|setiap|pelajaran|soal|teks|bagian|menit|lulus|simulasi|paket|seri|penguatan|tingkat|jilid|buku|bab|pengumuman|ungkapan|menulis|membaca|kata|tata|bahasa|lalu|atau|semua)\b/i;

function texts(): string[] {
  const out = new Set<string>();
  for (const list of Object.values(OUTLINE)) for (const o of list) out.add(o.title);
  for (const m of MODULES) [m.title, m.focus, m.outcome].forEach((s) => out.add(s));
  for (const l of LESSONS) out.add(l.title);
  for (const s of SETS) [s.title, s.desc, s.examName].forEach((x) => out.add(x));
  for (const e of Object.values(EXAMS)) {
    e.policy.forEach((p) => out.add(p));
    for (const sec of e.sections) for (const p of sec.parts) out.add(p.about);
  }
  for (const b of BOOKS) [b.title, b.sub, b.about, b.source].forEach((x) => out.add(x));
  return [...out];
}

test('katalog: setiap teks Indonesia punya terjemahan EN & JA', () => {
  const missing: string[] = [];
  for (const s of texts()) {
    if (!ID_WORDS.test(s)) continue;
    for (const L of ['en', 'ja'] as const) {
      const out = ctr(L, s);
      if (out === s || ID_WORDS.test(out.replace(/[„“「」『』].*?[“」』]/g, ''))) missing.push(`${L}: ${s}`);
    }
  }
  assert.deepEqual(missing, []);
});

test('katalog: bahasa Indonesia tidak berubah, pola berangka diterjemahkan', () => {
  assert.equal(ctr('id', 'Simulasi A1 · Paket 1'), 'Simulasi A1 · Paket 1');
  assert.equal(ctr('en', 'Simulasi A1 · Paket 1'), 'A1 practice test · Set 1');
  assert.equal(ctr('ja', 'Konjugasi Präsens · Seri 3'), '現在形の活用・シリーズ3');
  assert.equal(ctr('en', 'JLPT N5 · Simulasi 2'), 'JLPT N5 · Mock exam 2');
  assert.equal(ctr('en', 'Franz Kafka · bacaan domain publik'), 'Franz Kafka · public-domain reading');
});
