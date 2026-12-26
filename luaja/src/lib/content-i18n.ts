/**
 * Terjemahan teks katalog (judul modul & pelajaran, paket latihan, format simulasi, pustaka) untuk antarmuka EN dan JA.
 * Isi pelajaran dan pembahasan tetap berbahasa Indonesia (lihat `content.idNotice`); yang diterjemahkan di sini hanya teks
 * yang tampil di daftar, judul dan keterangan halaman. Semua terjemahan ditulis tangan (pemilik: tanpa autotranslate).
 *
 * Teks yang tidak ada di peta dikembalikan apa adanya; uji unit memastikan setiap teks Indonesia di data katalog punya
 * terjemahan EN dan JA.
 */
import type { Lang } from './i18n.ts';
import type { BookMeta } from '../library/types.ts';
import type { PSet } from '../practice/types.ts';
import type { Module } from '../course/schema.ts';
import type { ExamSpec } from '../exam/specs.ts';
import type { Mock } from '../exam/types.ts';

type Pair = readonly [en: string, ja: string];

/** Teks utuh: Indonesia → [Inggris, Jepang]. */
const EXACT: Record<string, Pair> = {
  /* peta modul & judul modul */
  'Halo! Saya…': ["Hello! I'm…", 'こんにちは！私は…'],
  'Keluarga dan teman': ['Family and friends', '家族と友だち'],
  'Rumah dan tempat tinggal': ['Home and housing', '住まい'],
  'Makan dan minum': ['Eating and drinking', '食べ物と飲み物'],
  'Waktu dan kegiatan sehari-hari': ['Time and daily activities', '時間と一日の生活'],
  'Belanja': ['Shopping', '買い物'],
  'Di kota': ['In town', '町で'],
  'Kesehatan dan tubuh': ['Health and the body', '健康と体'],
  'Kerja dan belajar': ['Work and study', '仕事と勉強'],
  'Liburan dan cuaca': ['Holidays and weather', '休暇と天気'],
  'Halo! Senang bertemu': ['Hello! Nice to meet you', 'こんにちは！はじめまして'],
  'Benda di sekitarku': ['Things around me', '身の回りのもの'],
  'Rutinitas harian': ['My daily routine', '毎日の習慣'],
  'Makanan dan minuman': ['Food and drink', '食べ物と飲み物'],
  'Rumah dan kota': ['Home and town', '家と町'],
  'Waktu, hari dan tanggal': ['Time, days and dates', '時間・曜日・日付'],
  'Belanja dan harga': ['Shopping and prices', '買い物と値段'],
  "Kemampuan: can / can't": ["Abilities: can / can't", "できること：can / can't"],
  'Senang berkenalan': ['Nice to meet you', 'はじめまして'],
  'Hiragana dan katakana lengkap': ['All of hiragana and katakana', 'ひらがな・カタカナを全部'],
  'Tempat dan arah': ['Places and directions', '場所と方向'],
  'Waktu dan kegiatan': ['Time and activities', '時間と行動'],
  'Kata kerja ます': ['ます verbs', 'ます形の動詞'],
  'Kata sifat い dan な': ['い and な adjectives', 'い形容詞とな形容詞'],
  'Ada dan berada: あります・います': ['There is, there are: あります・います', '存在の表現：あります・います'],
  'Keinginan dan ajakan': ['Wishes and invitations', '希望と誘い'],
  'Bentuk て dan permintaan': ['The て-form and requests', 'て形とお願い'],
  /* judul pelajaran */
  'Halo dan sampai jumpa': ['Hello and goodbye', 'あいさつとお別れ'],
  'Siapa namamu?': ["What's your name?", 'お名前は？'],
  'Dari mana asalmu?': ['Where are you from?', 'どこから来ましたか？'],
  'Ini saya': ['This is me', 'これが私です'],
  'Siapa itu?': ['Who is that?', 'あの人はだれ？'],
  'Mengeja nama': ['Spelling names', '名前のつづり'],
  'Data diri': ['Personal details', '個人情報'],
  'Ini keluargaku': ['This is my family', '私の家族'],
  'Salam sehari-hari': ['Everyday greetings', '毎日のあいさつ'],
  'Perkenalan diri': ['Introducing yourself', '自己紹介'],
  'Asal dan pekerjaan': ['Origin and occupation', '出身と職業'],
  'Angka dan nomor telepon': ['Numbers and phone numbers', '数字と電話番号'],
  'Ini, itu, dan milik siapa': ['This, that and whose', 'これ・それ・だれの'],
  /* fokus & hasil modul */
  'Alfabet & lafal dasar, kata ganti orang, sein / heißen / kommen / wohnen, pertanyaan W-, konjugasi Präsens, kata kerja di posisi kedua': [
    'The alphabet & basic pronunciation, personal pronouns, sein / heißen / kommen / wohnen, W-questions, present-tense conjugation, the verb in second position',
    'アルファベットと基本の発音、人称代名詞、sein / heißen / kommen / wohnen、W疑問文、現在形の活用、動詞が2番目に来る語順',
  ],
  'Sapaan formal & informal, to be (am / is / are), alfabet & mengeja, angka 0–20, negara & kebangsaan, my / your / his / her': [
    'Formal & informal greetings, to be (am / is / are), the alphabet & spelling, numbers 0–20, countries & nationalities, my / your / his / her',
    'フォーマル・カジュアルなあいさつ、to be（am / is / are）、アルファベットとつづり、数字0〜20、国と国籍、my / your / his / her',
  ],
  'Salam sehari-hari, わたしは〜です, pertanyaan 〜ですか, kebangsaan 〜じん, profesi, angka 0–10, これ・それ・あれ, partikel の': [
    'Everyday greetings, わたしは〜です, questions with 〜ですか, nationality with 〜じん, occupations, numbers 0–10, これ・それ・あれ, the particle の',
    '毎日のあいさつ、わたしは〜です、〜ですかの疑問文、国籍の〜じん、職業、数字0〜10、これ・それ・あれ、助詞「の」',
  ],
  'Menyapa, memperkenalkan diri dan orang lain, mengeja nama, menyebut asal dan tempat tinggal, angka 0–20': [
    'Greet people, introduce yourself and others, spell your name, say where you come from and where you live, numbers 0–20',
    'あいさつをする、自分と他の人を紹介する、名前のつづりを言う、出身と住んでいる所を言う、数字0〜20',
  ],
  'Menyapa, memperkenalkan diri dan orang lain, mengeja nama, menyebut asal, usia, nomor telepon dan anggota keluarga': [
    'Greet people, introduce yourself and others, spell your name, say where you come from, your age, your phone number and your family members',
    'あいさつをする、自分と他の人を紹介する、名前のつづりを言う、出身・年齢・電話番号・家族を言う',
  ],
  'Menyapa, memperkenalkan diri, menyebut asal dan pekerjaan, menyebut angka dan nomor telepon, menunjuk benda dan pemiliknya': [
    'Greet people, introduce yourself, say where you come from and what you do, say numbers and phone numbers, point to things and say whose they are',
    'あいさつをする、自己紹介をする、出身と職業を言う、数字と電話番号を言う、物とその持ち主を言う',
  ],

  /* keterangan paket latihan */
  'Lesen Teil 1 (e-mail), Lesen Teil 3 (papan pengumuman) dan struktur dasar: sein, kommen, heißen, artikel, kata tanya.': [
    'Lesen Teil 1 (an email), Lesen Teil 3 (notices) and basic structures: sein, kommen, heißen, articles, question words.',
    'Lesen Teil 1（メール）、Lesen Teil 3（掲示）と基本の文法：sein、kommen、heißen、冠詞、疑問詞。',
  ],
  'Lesen Teil 1 (profil), Lesen Teil 2 (memilih iklan yang cocok) dan struktur: möchten, sprechen, kein/keine, artikel.': [
    'Lesen Teil 1 (a profile), Lesen Teil 2 (choosing the right advert) and structures: möchten, sprechen, kein/keine, articles.',
    'Lesen Teil 1（プロフィール）、Lesen Teil 2（合う広告を選ぶ）と文法：möchten、sprechen、kein/keine、冠詞。',
  ],
  'Pengumuman kursus, papan museum dan kereta, serta struktur: sein/haben, essen, Präposition ins, artikel.': [
    'A course notice, museum and train signs, plus structures: sein/haben, essen, the preposition ins, articles.',
    '語学学校のお知らせ、美術館と電車の掲示、文法：sein/haben、essen、前置詞ins、冠詞。',
  ],
  'Lesen (cerita liburan) dan struktur A2: Perfekt dengan haben/sein, Dativ, weil/dass, komparatif, verba refleksif.': [
    'Lesen (a holiday story) and A2 structures: the Perfekt with haben/sein, the Dativ, weil/dass, comparatives, reflexive verbs.',
    'Lesen（休暇の話）とA2の文法：haben/seinを使うPerfekt、Dativ、weil/dass、比較級、再帰動詞。',
  ],
  'E-mail resmi (undangan wawancara) dan struktur: kata kerja modal, Partizip II, Präposition + Dativ, kalimat relatif, Präteritum sein.': [
    'A formal email (an interview invitation) and structures: modal verbs, Partizip II, prepositions + Dativ, relative clauses, the Präteritum of sein.',
    'フォーマルなメール（面接の案内）と文法：話法の助動詞、Partizip II、前置詞＋Dativ、関係文、seinのPräteritum。',
  ],
  'Lesen (artikel tentang Ausbildung) dan struktur B1: Konjunktiv II, Passiv, pertanyaan tak langsung, Genitiv-Relativ, obwohl, je … desto, damit, Präteritum.': [
    'Lesen (an article about vocational training) and B1 structures: Konjunktiv II, the Passiv, indirect questions, genitive relative clauses, obwohl, je … desto, damit, the Präteritum.',
    'Lesen（職業訓練についての記事）とB1の文法：Konjunktiv II、受動態、間接疑問文、2格の関係文、obwohl、je … desto、damit、Präteritum。',
  ],
  'Membaca teks pendek tentang diri sendiri, lalu to be, jamak, a/an, present simple dan preposisi waktu.': [
    'Read a short text about yourself, then to be, plurals, a/an, the present simple and prepositions of time.',
    '自分についての短い文章を読み、to be、複数形、a/an、現在形、時を表す前置詞を練習します。',
  ],
  'Membaca pengumuman perpustakaan, lalu there is/are, can, present continuous, how much, do/does.': [
    'Read a library notice, then there is/are, can, the present continuous, how much, do/does.',
    '図書館のお知らせを読み、there is/are、can、現在進行形、how much、do/doesを練習します。',
  ],
  'Membaca e-mail liburan, lalu past simple, present perfect, komparatif & superlatif, past continuous, must, any.': [
    'Read a holiday email, then the past simple, the present perfect, comparatives & superlatives, the past continuous, must, any.',
    '休暇のメールを読み、過去形、現在完了形、比較級と最上級、過去進行形、must、anyを練習します。',
  ],
  'Delapan soal Structure (melengkapi kalimat) dan tujuh soal Written Expression (menemukan bagian yang salah), seperti Bagian 2 TOEFL ITP.': [
    'Eight Structure questions (completing sentences) and seven Written Expression questions (finding the error), as in Section 2 of the TOEFL ITP.',
    'Structure（文を完成させる）8問とWritten Expression（誤りを見つける）7問。TOEFL ITPのセクション2と同じ形式です。',
  ],
  'Partisip pembuka, inversi „Seldom“, klausa relatif, subjunctive, so … that, kesalahan bentuk jamak dan preposisi.': [
    'Opening participles, inversion after “Seldom”, relative clauses, the subjunctive, so … that, plural and preposition errors.',
    '文頭の分詞構文、「Seldom」の後の倒置、関係詞節、仮定法、so … that、複数形と前置詞の誤り。',
  ],
  'Satu bacaan akademik (hutan mangrove) dengan soal TRUE/FALSE/NOT GIVEN, pilihan ganda, makna kata dan judul — seperti Passage 1 IELTS.': [
    'One academic passage (mangrove forests) with TRUE/FALSE/NOT GIVEN, multiple-choice, word-meaning and heading questions — like IELTS Passage 1.',
    'アカデミックな長文1題（マングローブ林）。TRUE/FALSE/NOT GIVEN、多肢選択、語の意味、見出しの問題 — IELTSのPassage 1と同じ形式です。',
  ],
  'Bacaan kanji, penulisan kanji, kosakata dalam konteks, partikel dasar dan bacaan pendek perkenalan diri.': [
    'Kanji readings, kanji writing, vocabulary in context, basic particles and a short self-introduction to read.',
    '漢字読み、表記、文脈に合う語彙、基本の助詞、短い自己紹介の読解。',
  ],
  'Kanji arah dan waktu, kata sifat, ungkapan sehari-hari, partikel と, bentuk lampau dan bacaan catatan harian.': [
    'Kanji for directions and time, adjectives, everyday expressions, the particle と, the past tense and a diary entry to read.',
    '方向と時間の漢字、形容詞、日常の表現、助詞「と」、過去形、日記の読解。',
  ],
  'Kanji arah mata angin, warna dan waktu, kosakata kegiatan harian, partikel waktu, なにも + negatif, どちら, dan memo singkat.': [
    'Kanji for compass points, colours and time, vocabulary for daily activities, time particles, なにも + negative, どちら, and a short memo.',
    '方角・色・時間の漢字、一日の行動の語彙、時の助詞、なにも＋否定、どちら、短いメモの読解。',
  ],
  'Kanji N4, kosakata keterangan, pola 〜たことがある, 〜と, 〜てもらう, 〜ている/〜てある, 〜ようになる, 〜たほうがいい, dan pengumuman perpustakaan.': [
    'N4 kanji, adverbs, the patterns 〜たことがある, 〜と, 〜てもらう, 〜ている/〜てある, 〜ようになる, 〜たほうがいい, and a library notice.',
    'N4の漢字、副詞、文型〜たことがある・〜と・〜てもらう・〜ている／〜てある・〜ようになる・〜たほうがいい、図書館のお知らせの読解。',
  ],
  'Kenali gender kata benda A1 — fondasi semua kasus (Akkusativ, Dativ) di jenjang berikutnya.': [
    'Learn the gender of A1 nouns — the basis for every case (Akkusativ, Dativ) at the next levels.',
    'A1の名詞の性を覚えます。次のレベルで学ぶすべての格（Akkusativ、Dativ）の土台です。',
  ],
  'Bentuk kata kerja untuk ich, du, er/sie/es, wir, ihr — beraturan, berubah vokal, dan modal.': [
    'Verb forms for ich, du, er/sie/es, wir, ihr — regular verbs, vowel-changing verbs and modals.',
    'ich、du、er/sie/es、wir、ihrの動詞の形 — 規則動詞、母音が変わる動詞、話法の助動詞。',
  ],
  'Bentuk lampau (V2) dan partisip (V3) kata kerja tak beraturan yang paling sering muncul di ujian.': [
    'The past simple (V2) and past participle (V3) of the irregular verbs that come up most often in exams.',
    '試験によく出る不規則動詞の過去形（V2）と過去分詞（V3）。',
  ],
  'Membaca dan mengenali semua hiragana dasar dan bertitik (dakuten/handakuten).': [
    'Read and recognise every basic hiragana and those with marks (dakuten/handakuten).',
    '基本のひらがなと濁音・半濁音のひらがなをすべて読み分けます。',
  ],
  'Membaca dan mengenali semua katakana — termasuk pasangan yang mirip (シ/ツ, ソ/ン).': [
    'Read and recognise every katakana — including look-alike pairs (シ/ツ, ソ/ン).',
    'すべてのカタカナを読み分けます。似ている組み合わせ（シ／ツ、ソ／ン）も含みます。',
  ],
  'Bacaan dan arti kosakata kanji N5 yang paling sering keluar di 漢字読み dan 語彙.': [
    'Readings and meanings of the N5 kanji words that come up most often in 漢字読み and 語彙.',
    '漢字読みと語彙によく出るN5の漢字語の読み方と意味。',
  ],
  /* judul latihan penguatan */
  'Artikel der · die · das': ['Articles der · die · das', '冠詞 der · die · das'],
  'Konjugasi Präsens': ['Present-tense conjugation', '現在形の活用'],
  'Irregular verbs V2 – V3': ['Irregular verbs V2 – V3', '不規則動詞 V2 – V3'],
  'Hiragana': ['Hiragana', 'ひらがな'],
  'Katakana': ['Katakana', 'カタカナ'],
  'Kosakata kanji N5': ['N5 kanji vocabulary', 'N5の漢字語彙'],

  /* simulasi: keterangan bagian */
  'Bacaan kata berhuruf kanji': ['Reading words written in kanji', '漢字で書かれた語の読み方'],
  'Penulisan kanji/katakana dari kata berhiragana': ['Writing hiragana words in kanji/katakana', 'ひらがなの語を漢字・カタカナで書く'],
  'Kata yang cocok dengan konteks': ['The word that fits the context', '文脈に合う語'],
  'Ungkapan yang paling dekat artinya': ['The expression closest in meaning', '意味がいちばん近い表現'],
  'Bentuk tata bahasa yang tepat': ['The correct grammatical form', '正しい文法形式'],
  'Menyusun kalimat (★)': ['Building the sentence (★)', '文の組み立て（★）'],
  'Tata bahasa dalam wacana': ['Grammar in a passage', '文章の中の文法'],
  'Teks pendek ±80 karakter': ['Short text, about 80 characters', '短い文章（約80字）'],
  'Teks sedang ±250 karakter': ['Medium text, about 250 characters', '中くらいの文章（約250字）'],
  'Mencari informasi dari pengumuman/brosur': ['Finding information in a notice/brochure', 'お知らせ・パンフレットから情報を探す'],
  'Apa yang harus dilakukan berikutnya': ['What to do next', '次に何をするか'],
  'Menangkap poin yang ditanyakan': ['Catching the point asked about', '問われているポイントを聞き取る'],
  'Ungkapan yang tepat untuk situasi': ['The right expression for the situation', '場面に合う表現'],
  'Tanggapan langsung': ['Quick responses', 'すぐに応答する'],
  'Penulisan kanji dari kata berhiragana': ['Writing hiragana words in kanji', 'ひらがなの語を漢字で書く'],
  'Pemakaian kata yang benar dalam kalimat': ['Using a word correctly in a sentence', '文の中での正しい語の使い方'],
  'Teks pendek ±100–200 karakter': ['Short text, about 100–200 characters', '短い文章（約100〜200字）'],
  'Teks sedang ±450 karakter': ['Medium text, about 450 characters', '中くらいの文章（約450字）'],
  'Mencari informasi dari brosur/pengumuman': ['Finding information in a brochure/notice', 'パンフレット・お知らせから情報を探す'],
  'Penulisan kanji': ['Writing kanji', '漢字の書き方'],
  'Pemakaian kata yang benar': ['Using words correctly', '正しい語の使い方'],
  'Teks pendek ±150–200 karakter': ['Short text, about 150–200 characters', '短い文章（約150〜200字）'],
  'Teks sedang ±350 karakter': ['Medium text, about 350 characters', '中くらいの文章（約350字）'],
  'Teks panjang ±550 karakter': ['Long text, about 550 characters', '長い文章（約550字）'],
  'Mencari informasi': ['Finding information', '情報を探す'],
  'Menangkap maksud/pendapat pembicara': ["Catching the speaker's intention/opinion", '話し手の意図・意見を聞き取る'],
  'Pembentukan kata (awalan/akhiran)': ['Word formation (prefixes/suffixes)', '語形成（接頭語・接尾語）'],
  'Teks pendek ±200 karakter': ['Short text, about 200 characters', '短い文章（約200字）'],
  'Teks sedang ±500 karakter': ['Medium text, about 500 characters', '中くらいの文章（約500字）'],
  'Membandingkan dua teks': ['Comparing two texts', '2つの文章を比べる'],
  'Gagasan penulis dalam teks panjang': ["The writer's ideas in a long text", '長い文章で筆者の考えをつかむ'],
  'Menangkap maksud pembicara': ["Catching the speaker's intention", '話し手の意図を聞き取る'],
  'Memadukan beberapa informasi': ['Combining several pieces of information', '複数の情報をまとめる'],
  'Teks panjang ±1.000 karakter': ['Long text, about 1,000 characters', '長い文章（約1,000字）'],
  'Membandingkan beberapa teks': ['Comparing several texts', '複数の文章を比べる'],
  'Enam percakapan singkat sehari-hari — pilih a, b atau c (diputar 2×)': ['Six short everyday conversations — choose a, b or c (played 2×)', '日常の短い会話6つ — a・b・cから選ぶ（2回再生）'],
  'Empat pengumuman di tempat umum — richtig atau falsch (diputar 1×)': ['Four announcements in public places — richtig or falsch (played 1×)', '公共の場のアナウンス4つ — richtigかfalschか（1回再生）'],
  'Lima pesan telepon — pilih a, b atau c (diputar 2×)': ['Five phone messages — choose a, b or c (played 2×)', '電話のメッセージ5つ — a・b・cから選ぶ（2回再生）'],
  'Dua pesan/e-mail pendek — richtig atau falsch': ['Two short messages/emails — richtig or falsch', '短いメッセージ・メール2つ — richtigかfalschか'],
  'Iklan kecil berpasangan — pilih iklan a atau b': ['Pairs of small ads — choose ad a or b', '2つ1組の小さな広告 — aかbを選ぶ'],
  'Papan & pengumuman — richtig atau falsch': ['Signs & notices — richtig or falsch', '掲示とお知らせ — richtigかfalschか'],
  'Mengisi formulir: 5 isian dari teks pendek (1 poin per isian)': ['Filling in a form: 5 gaps from a short text (1 point each)', '用紙に記入する：短い文章から5か所（各1点）'],
  'Menulis pesan ±30 kata mencakup 3 poin (10 poin)': ['Writing a message of about 30 words covering 3 points (10 points)', '3つの要点を入れて約30語のメッセージを書く（10点）'],
  'Memperkenalkan diri, mengeja, menyebut angka (3 poin)': ['Introducing yourself, spelling, saying numbers (3 points)', '自己紹介・つづり・数字を言う（3点）'],
  'Bertanya & menjawab dengan kartu kata (6 poin)': ['Asking & answering with word cards (6 points)', '単語カードで質問し、答える（6点）'],
  'Membuat & menanggapi permintaan dengan kartu gambar (6 poin)': ['Making & answering requests with picture cards (6 points)', '絵カードでお願いをし、それに応える（6点）'],
  /* simulasi: kebijakan */
  'JLPT memakai skala skor setara (equating), bukan sekadar persentase; simulasi LUAJA memperkirakan skor skala dari jawaban benar per kelompok.': [
    'The JLPT uses equated scaled scores, not plain percentages; LUAJA mock exams estimate the scaled score from your correct answers in each group.',
    'JLPTは単純な正答率ではなく、等化された尺度得点を使います。LUAJAの模擬試験は得点区分ごとの正答数から尺度得点を推定します。',
  ],
  'Jumlah soal per bagian mengikuti 目安 (perkiraan resmi) JLPT; pada ujian sebenarnya jumlah dapat sedikit berbeda.': [
    "The number of questions in each part follows the JLPT's official 目安 (guideline); in the real test the number may differ slightly.",
    '大問ごとの問題数はJLPT公式の目安に従っています。実際の試験では多少異なることがあります。',
  ],
  'Semua soal pilihan ganda (4 pilihan, kadang 3 pada 聴解). Tidak ada pengurangan nilai untuk jawaban salah — jawab semua soal.': [
    'Every question is multiple choice (4 options, sometimes 3 in 聴解). Wrong answers cost nothing — answer every question.',
    'すべて多肢選択式です（4択、聴解では3択の場合もあり）。誤答による減点はないので、すべての問題に答えましょう。',
  ],
  'Ujian dengar (聴解) diputar SATU kali; simulasi ini mengikuti aturan itu.': [
    'The listening test (聴解) is played ONCE; this mock exam follows that rule.',
    '聴解の音声は1回だけ流れます。この模擬試験もそのルールに従います。',
  ],
  'Empat bagian: Hören ±20 menit (15 soal), Lesen 25 menit (15 soal), Schreiben 20 menit (formulir 5 isian + pesan ±30 kata), Sprechen ±15 menit dalam kelompok. Bagian tertulis 65 menit tanpa jeda; tanpa kamus.': [
    'Four parts: Hören about 20 minutes (15 questions), Lesen 25 minutes (15 questions), Schreiben 20 minutes (a form with 5 gaps + a message of about 30 words), Sprechen about 15 minutes in a group. The written part lasts 65 minutes with no break; no dictionaries.',
    '4つのパート：Hören 約20分（15問）、Lesen 25分（15問）、Schreiben 20分（記入欄5つの用紙＋約30語のメッセージ）、Sprechen グループで約15分。筆記は休憩なしの65分で、辞書は使えません。',
  ],
  'Setiap bagian bernilai 15 poin mentah; poin mentah × 1,66 lalu dibulatkan → skor resmi 0–100 (75 tertulis + 25 lisan).': [
    'Each part is worth 15 raw points; raw points × 1.66, rounded → an official score of 0–100 (75 written + 25 oral).',
    '各パートは素点15点です。素点×1.66を四捨五入すると公式スコア0〜100点（筆記75点＋口頭25点）になります。',
  ],
  'Lulus bila skor ≥ 60 dari 100 DAN keempat bagian dikerjakan. Predikat: 90–100 sehr gut · 80–89 gut · 70–79 befriedigend · 60–69 ausreichend · < 60 nicht bestanden.': [
    'You pass with a score of ≥ 60 out of 100 AND all four parts taken. Grades: 90–100 sehr gut · 80–89 gut · 70–79 befriedigend · 60–69 ausreichend · < 60 nicht bestanden.',
    '100点中60点以上、かつ4つのパートをすべて受験すれば合格です。評価：90–100 sehr gut・80–89 gut・70–79 befriedigend・60–69 ausreichend・60未満 nicht bestanden。',
  ],
  'Hören Teil 1 dan 3 diputar dua kali, Teil 2 satu kali — simulasi ini mengikuti aturan itu.': [
    'Hören Teil 1 and 3 are played twice, Teil 2 once — this mock exam follows that rule.',
    'Hören Teil 1と3は2回、Teil 2は1回流れます。この模擬試験もそのルールに従います。',
  ],
  'Schreiben Teil 2 & Sprechen dinilai penguji; di simulasi Anda menilai diri dengan rubrik resmi lalu membandingkan dengan contoh jawaban.': [
    'Schreiben Teil 2 & Sprechen are marked by examiners; in this mock exam you mark yourself with the official rubric and compare with a model answer.',
    'Schreiben Teil 2とSprechenは試験官が採点します。この模擬試験では公式の評価基準で自己採点し、解答例と比べます。',
  ],

  /* pustaka: teks tetap */
  'Penjelasan, contoh bersuara dan latihan berkunci jawaban': ['Explanations, audio examples and exercises with answer keys', '解説・音声付きの例・解答付きの練習問題'],
  'Buku pelajaran bahasa Jerman A1 lengkap: 13 bab bertahap dengan tujuan belajar, dialog bersuara, tabel tata bahasa, kosakata dengan lafal, dan latihan yang langsung dinilai — dari salam pertama sampai persiapan ujian Start Deutsch 1.': [
    'A complete A1 German coursebook: 13 step-by-step chapters with learning goals, audio dialogues, grammar tables, vocabulary with pronunciation and instantly marked exercises — from the first greeting to preparing for the Start Deutsch 1 exam.',
    'A1ドイツ語の総合教科書：学習目標・音声付き会話・文法表・発音付き語彙・すぐに採点される練習問題をそろえた段階的な13章。最初のあいさつからStart Deutsch 1の試験対策まで。',
  ],
  'Kamus kata inti VOA Learning English: setiap kata dengan jenis kata dan definisi bahasa Inggris yang sangat sederhana — cocok untuk belajar memahami arti langsung dalam bahasa Inggris. Dengarkan, uji diri, dan pakai kartu hafalan.': [
    'The VOA Learning English core word book: every word with its part of speech and a very simple English definition — good for learning to understand meanings directly in English. Listen, test yourself and use flashcards.',
    'VOA Learning Englishの基本語辞典：各語に品詞とごくやさしい英語の定義があり、英語のまま意味をつかむ練習にぴったりです。聞いて、自分をテストし、単語カードを使いましょう。',
  ],
  'Referensi tata bahasa Jerman dari University of Texas at Austin: setiap topik dijelaskan dengan contoh kalimat bersuara, lalu diuji dengan latihan isian dan pilihan ganda yang langsung dinilai.': [
    'A German grammar reference from the University of Texas at Austin: every topic is explained with audio example sentences, then tested with instantly marked gap-fill and multiple-choice exercises.',
    'テキサス大学オースティン校のドイツ語文法リファレンス：各トピックを音声付きの例文で説明し、すぐに採点される穴埋め・多肢選択問題で確認します。',
  ],
  'Video asli dari Würzburg dan Austin: penutur Jerman, Austria dan Swiss berbicara tentang topik setiap bab.': [
    "Authentic videos from Würzburg and Austin: speakers from Germany, Austria and Switzerland talk about each chapter's topic.",
    'ヴュルツブルクとオースティンで撮影した実際のビデオ：ドイツ・オーストリア・スイスの話者が各章のテーマについて話します。',
  ],
  'Kosakata tematik buku Deutsch im Blick (bab 6–10) dengan audio penutur asli Jerman.': [
    'Thematic vocabulary from Deutsch im Blick (chapters 6–10) with audio by native German speakers.',
    'Deutsch im Blick（第6〜10章）のテーマ別語彙。ドイツ語ネイティブの音声付きです。',
  ],
  'Video asli penutur Jerman untuk bab 6–10.': ['Authentic videos of German speakers for chapters 6–10.', '第6〜10章のドイツ語話者による実際のビデオ。'],
  'Daftar kosakata JLPT Jonathan Waller (CC BY) dengan arti dari JMdict (EDRDG, CC BY-SA 4.0), disusun open-anki-jlpt-decks (MIT)': [
    "Jonathan Waller's JLPT vocabulary lists (CC BY) with meanings from JMdict (EDRDG, CC BY-SA 4.0), compiled by open-anki-jlpt-decks (MIT)",
    'Jonathan WallerのJLPT語彙リスト（CC BY）、意味はJMdict（EDRDG、CC BY-SA 4.0）、編集はopen-anki-jlpt-decks（MIT）',
  ],
  'KANJIDIC2 (EDRDG, CC BY-SA 4.0), Kanji alive (CC BY 4.0), tingkat JLPT Jonathan Waller (CC BY) lewat kanji-data (MIT)': [
    'KANJIDIC2 (EDRDG, CC BY-SA 4.0), Kanji alive (CC BY 4.0), JLPT levels by Jonathan Waller (CC BY) via kanji-data (MIT)',
    'KANJIDIC2（EDRDG、CC BY-SA 4.0）、Kanji alive（CC BY 4.0）、JLPTレベルはJonathan Waller（CC BY）、kanji-data（MIT）経由',
  ],
};

type Rule = readonly [RegExp, (m: RegExpMatchArray) => string, (m: RegExpMatchArray) => string];

const LANG_NAME: Record<string, Pair> = { Inggris: ['English', '英語'], Jepang: ['Japanese', '日本語'], Jerman: ['German', 'ドイツ語'] };

/** Pola teks yang dibangkitkan (judul seri, angka, nama pengarang). Urutan penting: pola pertama yang cocok dipakai. */
const RULES: Rule[] = [
  /* judul paket latihan & simulasi */
  [/^Simulasi (\S+) · Paket (\d+)$/, (m) => `${m[1]} practice test · Set ${m[2]}`, (m) => `${m[1]} 模擬問題・セット${m[2]}`],
  [/^(.+) · Paket (\d+)$/, (m) => `${m[1]} · Set ${m[2]}`, (m) => `${m[1]}・セット${m[2]}`],
  [/^(.+) · Seri (\d+)$/, (m) => `${ctr('en', m[1]!)} · Series ${m[2]}`, (m) => `${ctr('ja', m[1]!)}・シリーズ${m[2]}`],
  [/^Penguatan · (.+)$/, (m) => `Reinforcement · ${m[1]}`, (m) => `強化・${m[1]}`],
  [/^(.+) · Simulasi (\d+)$/, (m) => `${m[1]} · Mock exam ${m[2]}`, (m) => `${m[1]}・第${m[2]}回`],
  /* kebijakan JLPT (angka & kelompok berbeda per jenjang) */
  [
    /^Lulus bila skor total ≥ (\d+) dari 180 DAN setiap kelompok skor mencapai nilai minimumnya \((.+)\)\. Satu kelompok di bawah minimum = tidak lulus, setinggi apa pun skor totalnya \(jlpt\.jp, „合否の判定“\)\.$/,
    (m) => `You pass with a total of ≥ ${m[1]} out of 180 AND every scoring group at or above its minimum (${m[2]!.replace(/setiap kelompok/g, 'each group')}). One group below its minimum means a fail, however high the total (jlpt.jp, “合否の判定”).`,
    (m) => `総合得点が180点中${m[1]}点以上、かつすべての得点区分が基準点（${m[2]!.replace(/setiap kelompok/g, '各区分')}）以上なら合格です。基準点に届かない区分が一つでもあると、総合得点に関係なく不合格です（jlpt.jp「合否の判定」）。`,
  ],
  /* pustaka: judul */
  [/^Kalimat (Inggris|Jepang|Jerman)–Indonesia · Tingkat (\d+) · Jilid (\d+)$/, (m) => `${LANG_NAME[m[1]!]![0]}–Indonesian sentences · Level ${m[2]} · Volume ${m[3]}`, (m) => `${LANG_NAME[m[1]!]![1]}–インドネシア語 例文・レベル${m[2]}・第${m[3]}巻`],
  [/^Kalimat (Inggris|Jepang|Jerman)–Indonesia · Tingkat (\d+)$/, (m) => `${LANG_NAME[m[1]!]![0]}–Indonesian sentences · Level ${m[2]}`, (m) => `${LANG_NAME[m[1]!]![1]}–インドネシア語 例文・レベル${m[2]}`],
  [/^Kosakata JLPT (N\d)$/, (m) => `JLPT ${m[1]} vocabulary`, (m) => `JLPT ${m[1]} 語彙`],
  [/^Kanji JLPT (N\d)$/, (m) => `JLPT ${m[1]} kanji`, (m) => `JLPT ${m[1]} 漢字`],
  [/^(.+ · )?Tata Bahasa Jerman (\w+)$/, (m) => `${m[1] ?? ''}German grammar ${m[2]}`, (m) => `${m[1] ?? ''}ドイツ語文法 ${m[2]}`],
  [/^(.+) · Buku (\w+)$/, (m) => `${m[1]} · Book ${m[2]}`, (m) => `${m[1]}・${m[2]}テキスト`],
  /* pustaka: subjudul */
  [/^(.+) · bacaan domain publik$/, (m) => `${m[1]} · public-domain reading`, (m) => `${m[1]}・パブリックドメインの読み物`],
  [/^(.+) · berfurigana$/, (m) => `${m[1]} · with furigana`, (m) => `${m[1]}・ふりがな付き`],
  [/^(\d+) kalimat asli dengan terjemahan Indonesia$/, (m) => `${m[1]} authentic sentences with Indonesian translations`, (m) => `インドネシア語訳付きの実際の例文 ${m[1]}文`],
  [/^(\d+) kata dengan bacaan, arti dan contoh kalimat$/, (m) => `${m[1]} words with readings, meanings and example sentences`, (m) => `読み方・意味・例文付きの${m[1]}語`],
  [/^(\d+) kanji: arti, bacaan on\/kun, jumlah goresan, contoh kata$/, (m) => `${m[1]} kanji: meanings, on/kun readings, stroke counts, example words`, (m) => `漢字${m[1]}字：意味・音読み／訓読み・画数・例語`],
  [/^Wawancara & „Sprache im Kontext“ Kapitel (.+)$/, (m) => `Interviews & “Sprache im Kontext”, Kapitel ${m[1]}`, (m) => `インタビューと「Sprache im Kontext」Kapitel ${m[1]}`],
  [/^(\d+) pelajaran video VOA bersama Anna$/, (m) => `${m[1]} VOA video lessons with Anna`, (m) => `AnnaとのVOAビデオレッスン ${m[1]}本`],
  [/^Kosakata Kapitel (.+) dengan audio penutur asli$/, (m) => `Vocabulary for Kapitel ${m[1]} with native-speaker audio`, (m) => `Kapitel ${m[1]}の語彙（ネイティブ音声付き）`],
  [/^(\d+) kata inti bahasa Inggris dengan definisi sederhana$/, (m) => `${m[1]} core English words with simple definitions`, (m) => `やさしい定義付きの英語基本語 ${m[1]}語`],
  [/^(\d+) bab dari alfabet sampai Perfekt, dengan dialog bersuara, kosakata dan latihan$/, (m) => `${m[1]} chapters from the alphabet to the Perfekt, with audio dialogues, vocabulary and exercises`, (m) => `アルファベットからPerfektまでの${m[1]}章（音声付き会話・語彙・練習問題）`],
  /* pustaka: uraian */
  [
    /^Buku kerja bab (\d+) Deutsch im Blick: latihan, dialog dan bacaan bab ini — bisa dibaca, didengarkan, dan setiap katanya diketuk untuk melihat arti\.$/,
    (m) => `Workbook for chapter ${m[1]} of Deutsch im Blick: the chapter's exercises, dialogues and readings — read them, listen to them and tap any word to see its meaning.`,
    (m) => `Deutsch im Blick 第${m[1]}章のワークブック：この章の練習問題・会話・読み物を読んだり聞いたりでき、単語をタップすると意味が表示されます。`,
  ],
  [
    /^Kalimat (Inggris|Jepang|Jerman) yang ditulis dan diperiksa komunitas Tatoeba, berpasangan dengan terjemahan Indonesia\. Dengarkan, tutup terjemahannya untuk menguji diri, lalu ucapkan ulang\.$/,
    (m) => `${LANG_NAME[m[1]!]![0]} sentences written and checked by the Tatoeba community, paired with Indonesian translations. Listen, hide the translation to test yourself, then say them aloud.`,
    (m) => `Tatoebaコミュニティが書いて確認した${LANG_NAME[m[1]!]![1]}の例文に、インドネシア語訳を付けました。聞いて、訳を隠して自分をテストし、声に出して言ってみましょう。`,
  ],
  [
    /^Kosakata tematik buku Deutsch im Blick \(bab (.+)\): setiap bagian dibacakan penutur asli Jerman; setiap kata bisa didengar ulang, disembunyikan artinya untuk menguji diri, dan disimpan ke Kosakata saya\.$/,
    (m) => `Thematic vocabulary from Deutsch im Blick (chapters ${m[1]}): every section is read by a native German speaker; every word can be replayed, have its meaning hidden to test yourself, and be saved to My words.`,
    (m) => `Deutsch im Blick（第${m[1]}章）のテーマ別語彙：各セクションをドイツ語のネイティブが読み上げます。単語は何度でも聞け、意味を隠して自分をテストでき、「マイ単語」に保存できます。`,
  ],
  [
    /^Kosakata yang lazim diujikan di JLPT (N\d): setiap kata dengan bacaan kana, arti dan contoh kalimat asli ber-terjemahan Indonesia \(Tatoeba\)\. Dengarkan, uji diri dengan menyembunyikan arti, lalu latih dengan kartu hafalan\.$/,
    (m) => `Vocabulary commonly tested at JLPT ${m[1]}: every word with its kana reading, meaning and an authentic example sentence with an Indonesian translation (Tatoeba). Listen, test yourself by hiding the meanings, then practise with flashcards.`,
    (m) => `JLPT ${m[1]}によく出る語彙：各語に読み仮名・意味・インドネシア語訳付きの実際の例文（Tatoeba）があります。聞いて、意味を隠して自分をテストし、単語カードで練習しましょう。`,
  ],
  [
    /^Kursus video Let's Learn English Level (\d+) dari VOA: setiap pelajaran berisi video percakapan, latihan berbicara, latihan lafal dan audio\. Tonton, tirukan, lalu lanjutkan ke pelajaran berikutnya\.$/,
    (m) => `VOA's Let's Learn English Level ${m[1]} video course: every lesson has a conversation video, speaking practice, pronunciation practice and audio. Watch, imitate, then move on to the next lesson.`,
    (m) => `VOAのビデオ講座Let's Learn English Level ${m[1]}：各レッスンに会話ビデオ・スピーキング練習・発音練習・音声があります。見て、まねして、次のレッスンへ進みましょう。`,
  ],
  [
    /^Semua kanji tingkat JLPT (N\d), diurutkan dari yang paling sering dipakai: arti, bacaan on & kun, jumlah goresan dan contoh kata bersuara — lalu kuis kecil di setiap halaman\.$/,
    (m) => `Every JLPT ${m[1]} kanji, ordered from the most frequent: meanings, on & kun readings, stroke counts and audio example words — with a short quiz on every page.`,
    (m) => `JLPT ${m[1]}の漢字すべてを使用頻度の高い順に：意味・音読みと訓読み・画数・音声付きの例語。各ページに小テストがあります。`,
  ],
  [
    /^„(.+)“ karya (.+) — teks domain publik dari Project Gutenberg, dibaca per halaman: dengarkan setiap paragraf, ketuk kata untuk mendengar dan menyimpannya, lalu lanjutkan ke bab berikutnya\.$/,
    (m) => `“${m[1]}” by ${m[2]} — a public-domain text from Project Gutenberg, read page by page: listen to each paragraph, tap words to hear and save them, then move on to the next chapter.`,
    (m) => `${m[2]}『${m[1]}』— Project Gutenbergのパブリックドメイン作品をページごとに読めます。段落ごとに聞き、単語をタップして発音を聞いて保存し、次の章へ進みましょう。`,
  ],
  [
    /^「(.+)」 karya (.+) — karya domain publik dari Aozora Bunko dengan furigana asli\. Dengarkan setiap paragraf, ketuk kalimat untuk mendengar ulang dan simpan ungkapan baru\.$/,
    (m) => `“${m[1]}” by ${m[2]} — a public-domain work from Aozora Bunko with its original furigana. Listen to each paragraph, tap a sentence to hear it again and save new expressions.`,
    (m) => `${m[2]}「${m[1]}」— 青空文庫のパブリックドメイン作品（原文のふりがな付き）。段落ごとに聞き、文をタップしてもう一度聞き、新しい表現を保存しましょう。`,
  ],
];

/** Terjemahkan satu teks katalog ke bahasa antarmuka; teks yang tidak dikenal dikembalikan apa adanya. */
export function ctr(L: Lang, s: string): string {
  if (L === 'id' || !s) return s;
  const i = L === 'en' ? 0 : 1;
  const ex = EXACT[s];
  if (ex) return ex[i];
  for (const [re, en, ja] of RULES) {
    const m = s.match(re);
    if (m) return i === 0 ? en(m) : ja(m);
  }
  return s;
}

/** Apakah teks ini punya terjemahan (dipakai uji unit). */
export const hasCtr = (s: string): boolean => ctr('en', s) !== s || ctr('ja', s) !== s;

/** Salinan paket latihan dengan judul, nama ujian dan keterangan dalam bahasa antarmuka. */
export const locSet = <T extends Pick<PSet, 'title' | 'desc' | 'examName'>>(L: Lang, s: T): T =>
  L === 'id' ? s : { ...s, title: ctr(L, s.title), desc: ctr(L, s.desc), examName: ctr(L, s.examName) };

export const locModule = (L: Lang, m: Module): Module =>
  L === 'id' ? m : { ...m, title: ctr(L, m.title), focus: ctr(L, m.focus), outcome: ctr(L, m.outcome) };

export const locBook = <T extends Pick<BookMeta, 'title' | 'sub' | 'about' | 'source'>>(L: Lang, b: T): T =>
  L === 'id' ? b : { ...b, title: ctr(L, b.title), sub: ctr(L, b.sub), about: ctr(L, b.about), source: ctr(L, b.source) };

export const locExam = (L: Lang, e: ExamSpec): ExamSpec =>
  L === 'id' ? e : { ...e, policy: e.policy.map((p) => ctr(L, p)), sections: e.sections.map((sec) => ({ ...sec, parts: sec.parts.map((p) => ({ ...p, about: ctr(L, p.about) })) })) };

export const locMock = (L: Lang, m: Mock): Mock =>
  L === 'id' ? m : { ...m, title: ctr(L, m.title), sections: m.sections.map((sec) => ({ ...sec, parts: sec.parts.map((p) => ({ ...p, about: ctr(L, p.about) })) })) };
