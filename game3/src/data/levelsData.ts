import { StepLevel } from '../types/game';

export const STEP_HERO_LEVELS: StepLevel[] = [
  // --- LEVEL 2A: The Reference Level (from image.png) ---
  {
    id: 'alphabet_pqrs',
    category: 'alphabet',
    categoryLabel: 'Urutan Alfabet',
    title: 'Huruf p - q - r - s',
    subtitle: 'Urutkan huruf sesuai alfabet',
    instruction: 'Put the letters in order alphabetical order.',
    speechInstruction: 'Put the letters in alphabetical order.',
    difficulty: 'easy',
    items: [
      {
        id: 'letter_p',
        label: 'p',
        correctIndex: 0,
        type: 'letter',
        speechText: 'Huruf P',
      },
      {
        id: 'letter_q',
        label: 'q',
        correctIndex: 1,
        type: 'letter',
        speechText: 'Huruf Q',
      },
      {
        id: 'letter_r',
        label: 'r',
        correctIndex: 2,
        type: 'letter',
        speechText: 'Huruf R',
      },
      {
        id: 'letter_s',
        label: 's',
        correctIndex: 3,
        type: 'letter',
        speechText: 'Huruf S',
      },
    ],
    // In image.png: bottom row order is 'r', 'p', 'q', 's' (indices 2, 0, 1, 3)
    scrambledOrder: [2, 0, 1, 3],
  },

  // --- LEVEL 1A: Numbers 1-4 ---
  {
    id: 'numbers_1_4',
    category: 'numbers',
    categoryLabel: 'Urutan Angka',
    title: 'Angka 1 – 4',
    subtitle: 'Urutkan angka dari yang terkecil',
    instruction: 'Susun angka dari yang terkecil ke terbesar.',
    speechInstruction: 'Susun angka dari yang terkecil ke terbesar.',
    difficulty: 'easy',
    items: [
      {
        id: 'num_1',
        label: '1',
        correctIndex: 0,
        type: 'number',
        speechText: 'Satu',
      },
      {
        id: 'num_2',
        label: '2',
        correctIndex: 1,
        type: 'number',
        speechText: 'Dua',
      },
      {
        id: 'num_3',
        label: '3',
        correctIndex: 2,
        type: 'number',
        speechText: 'Tiga',
      },
      {
        id: 'num_4',
        label: '4',
        correctIndex: 3,
        type: 'number',
        speechText: 'Empat',
      },
    ],
    scrambledOrder: [3, 0, 2, 1], // 4, 1, 3, 2
  },

  // --- LEVEL 1B: Numbers Descending (Besar ke Kecil) ---
  {
    id: 'numbers_desc_8_5',
    category: 'numbers',
    categoryLabel: 'Urutan Angka',
    title: 'Angka 8 – 5 (Mundur)',
    subtitle: 'Urutkan dari yang terbesar ke terkecil',
    instruction: 'Susun angka dari yang terbesar ke terkecil.',
    speechInstruction: 'Susun angka dari yang terbesar ke terkecil.',
    difficulty: 'medium',
    items: [
      {
        id: 'num_8',
        label: '8',
        correctIndex: 0,
        type: 'number',
        speechText: 'Delapan',
      },
      {
        id: 'num_7',
        label: '7',
        correctIndex: 1,
        type: 'number',
        speechText: 'Tujuh',
      },
      {
        id: 'num_6',
        label: '6',
        correctIndex: 2,
        type: 'number',
        speechText: 'Enam',
      },
      {
        id: 'num_5',
        label: '5',
        correctIndex: 3,
        type: 'number',
        speechText: 'Lima',
      },
    ],
    scrambledOrder: [2, 0, 3, 1], // 6, 8, 5, 7
  },

  // --- LEVEL 2B: Alphabet A - D ---
  {
    id: 'alphabet_abcd',
    category: 'alphabet',
    categoryLabel: 'Urutan Alfabet',
    title: 'Huruf A – B – C – D',
    subtitle: 'Urutkan alfabet dasar',
    instruction: 'Susun huruf sesuai urutan alfabet (A - B - C - D).',
    speechInstruction: 'Susun huruf sesuai urutan alfabet A, B, C, D.',
    difficulty: 'easy',
    items: [
      {
        id: 'letter_a',
        label: 'A',
        correctIndex: 0,
        type: 'letter',
        speechText: 'Huruf A',
      },
      {
        id: 'letter_b',
        label: 'B',
        correctIndex: 1,
        type: 'letter',
        speechText: 'Huruf B',
      },
      {
        id: 'letter_c',
        label: 'C',
        correctIndex: 2,
        type: 'letter',
        speechText: 'Huruf C',
      },
      {
        id: 'letter_d',
        label: 'D',
        correctIndex: 3,
        type: 'letter',
        speechText: 'Huruf D',
      },
    ],
    scrambledOrder: [2, 0, 3, 1], // C, A, D, B
  },

  // --- LEVEL 3A: Word Builder BUKU ---
  {
    id: 'words_buku',
    category: 'words',
    categoryLabel: 'Susun Kata',
    title: 'Kata: BUKU',
    subtitle: 'Susun huruf acak menjadi kata BUKU',
    instruction: 'Susun huruf menjadi kata: B - U - K - U.',
    speechInstruction: 'Susun huruf acak menjadi kata BUKU.',
    difficulty: 'medium',
    items: [
      {
        id: 'char_b_1',
        label: 'B',
        correctIndex: 0,
        type: 'word_part',
        speechText: 'Huruf B',
      },
      {
        id: 'char_u_1',
        label: 'U',
        correctIndex: 1,
        type: 'word_part',
        speechText: 'Huruf U',
      },
      {
        id: 'char_k_1',
        label: 'K',
        correctIndex: 2,
        type: 'word_part',
        speechText: 'Huruf K',
      },
      {
        id: 'char_u_2',
        label: 'U',
        correctIndex: 3,
        type: 'word_part',
        speechText: 'Huruf U',
      },
    ],
    scrambledOrder: [1, 0, 3, 2], // U, B, U, K
  },

  // --- LEVEL 3B: Word Builder IKAN ---
  {
    id: 'words_ikan',
    category: 'words',
    categoryLabel: 'Susun Kata',
    title: 'Kata: IKAN',
    subtitle: 'Susun huruf acak menjadi kata IKAN',
    instruction: 'Susun huruf menjadi kata: I - K - A - N.',
    speechInstruction: 'Susun huruf acak menjadi kata IKAN.',
    difficulty: 'medium',
    items: [
      {
        id: 'char_i_1',
        label: 'I',
        correctIndex: 0,
        type: 'word_part',
        speechText: 'Huruf I',
      },
      {
        id: 'char_k_2',
        label: 'K',
        correctIndex: 1,
        type: 'word_part',
        speechText: 'Huruf K',
      },
      {
        id: 'char_a_1',
        label: 'A',
        correctIndex: 2,
        type: 'word_part',
        speechText: 'Huruf A',
      },
      {
        id: 'char_n_1',
        label: 'N',
        correctIndex: 3,
        type: 'word_part',
        speechText: 'Huruf N',
      },
    ],
    scrambledOrder: [2, 0, 3, 1], // A, I, N, K
  },

  // --- LEVEL 4: Butterfly Life Cycle (Metamorfosis) ---
  {
    id: 'lifecycle_butterfly',
    category: 'lifecycle',
    categoryLabel: 'Tahapan Kupu-Kupu',
    title: 'Metamorfosis Kupu-Kupu',
    subtitle: 'Urutkan 4 tahapan daur hidup kupu-kupu',
    instruction: 'Urutkan tahapan pertumbuhan kupu-kupu.',
    speechInstruction: 'Urutkan tahapan metamorfosis kupu-kupu dari awal sampai dewasa.',
    difficulty: 'hard',
    items: [
      {
        id: 'stage_1_egg',
        label: 'Telur',
        subLabel: 'Tahap 1',
        correctIndex: 0,
        type: 'lifecycle',
        svgIcon: 'egg',
        speechText: 'Tahap Satu: Telur',
      },
      {
        id: 'stage_2_caterpillar',
        label: 'Ulat',
        subLabel: 'Tahap 2',
        correctIndex: 1,
        type: 'lifecycle',
        svgIcon: 'caterpillar',
        speechText: 'Tahap Dua: Ulat',
      },
      {
        id: 'stage_3_chrysalis',
        label: 'Kepompong',
        subLabel: 'Tahap 3',
        correctIndex: 2,
        type: 'lifecycle',
        svgIcon: 'chrysalis',
        speechText: 'Tahap Tiga: Kepompong',
      },
      {
        id: 'stage_4_butterfly',
        label: 'Kupu-Kupu',
        subLabel: 'Tahap 4',
        correctIndex: 3,
        type: 'lifecycle',
        svgIcon: 'butterfly',
        speechText: 'Tahap Empat: Kupu-Kupu Dewasa',
      },
    ],
    scrambledOrder: [2, 0, 3, 1], // Kepompong, Telur, Kupu-kupu, Ulat
  },

  // --- LEVEL 5: Logic Pattern (Merah - Biru - Merah - Biru) ---
  {
    id: 'pattern_colors',
    category: 'patterns',
    categoryLabel: 'Pola Logika',
    title: 'Pola Bentuk Berulang',
    subtitle: 'Lengkapi susunan pola secara berurutan',
    instruction: 'Susun pola berulang: Lingkaran Merah → Biru → Merah → Biru.',
    speechInstruction: 'Susun pola logika warna berurutan secara benar.',
    difficulty: 'medium',
    items: [
      {
        id: 'pat_1_red',
        label: 'Merah',
        correctIndex: 0,
        type: 'pattern',
        svgIcon: 'red_circle',
        speechText: 'Lingkaran Merah',
      },
      {
        id: 'pat_2_blue',
        label: 'Biru',
        correctIndex: 1,
        type: 'pattern',
        svgIcon: 'blue_circle',
        speechText: 'Lingkaran Biru',
      },
      {
        id: 'pat_3_red',
        label: 'Merah',
        correctIndex: 2,
        type: 'pattern',
        svgIcon: 'red_circle',
        speechText: 'Lingkaran Merah',
      },
      {
        id: 'pat_4_blue',
        label: 'Biru',
        correctIndex: 3,
        type: 'pattern',
        svgIcon: 'blue_circle',
        speechText: 'Lingkaran Biru',
      },
    ],
    scrambledOrder: [1, 2, 0, 3],
  },
];
