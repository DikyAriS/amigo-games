import { PaintColor, Point2D, TraceLevel } from '../types/game';

export const MAGIC_PAINT_COLORS: PaintColor[] = [
  { id: 'gold', name: 'Emas Kunang', hex: '#f59e0b', glow: 'rgba(245, 158, 11, 0.35)' },
  { id: 'berry', name: 'Merah Berry', hex: '#ec4899', glow: 'rgba(236, 72, 153, 0.35)' },
  { id: 'sky', name: 'Biru Langit', hex: '#0ea5e9', glow: 'rgba(14, 165, 233, 0.35)' },
  { id: 'emerald', name: 'Hijau Rimba', hex: '#10b981', glow: 'rgba(16, 185, 129, 0.35)' },
];

function lerpLine(a: Point2D, b: Point2D, steps: number): Point2D[] {
  const pts: Point2D[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    pts.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  }
  return pts;
}

function arcPoints(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  startDeg: number,
  endDeg: number,
  steps: number
): Point2D[] {
  const pts: Point2D[] = [];
  for (let i = 0; i <= steps; i++) {
    const deg = startDeg + ((endDeg - startDeg) * i) / steps;
    const rad = (deg * Math.PI) / 180;
    pts.push({ x: cx + Math.cos(rad) * rx, y: cy + Math.sin(rad) * ry });
  }
  return pts;
}

export const TRACE_LEVELS: TraceLevel[] = [
  // HURUF BESAR
  {
    id: 'letter_a',
    title: 'Huruf A',
    symbol: 'A',
    category: 'huruf',
    categoryLabel: 'Huruf Besar',
    instruction: 'Jiplak huruf A dari bintang bernomor!',
    speechInstruction: 'Ayo jiplak huruf A untuk Apel!',
    phonicsHint: 'A — A-pel 🍎',
    rewardEmoji: '🍎',
    rewardWord: 'Apel Merah',
    strokes: [
      { id: 'a1', label: '1. Garis miring kiri', points: lerpLine({ x: 0.5, y: 0.15 }, { x: 0.25, y: 0.85 }, 6) },
      { id: 'a2', label: '2. Garis miring kanan', points: lerpLine({ x: 0.5, y: 0.15 }, { x: 0.75, y: 0.85 }, 6) },
      { id: 'a3', label: '3. Jembatan tengah', points: lerpLine({ x: 0.34, y: 0.6 }, { x: 0.66, y: 0.6 }, 4) },
    ],
  },
  {
    id: 'letter_b',
    title: 'Huruf B',
    symbol: 'B',
    category: 'huruf',
    categoryLabel: 'Huruf Besar',
    instruction: 'Jiplak huruf B dengan rapi!',
    speechInstruction: 'Ayo jiplak huruf B untuk Bola!',
    phonicsHint: 'B — Bo-la ⚽',
    rewardEmoji: '⚽',
    rewardWord: 'Bola Kaki',
    strokes: [
      { id: 'b1', label: '1. Tiang lurus turun', points: lerpLine({ x: 0.3, y: 0.15 }, { x: 0.3, y: 0.85 }, 6) },
      { id: 'b2', label: '2. Perut atas', points: arcPoints(0.35, 0.325, 0.28, 0.175, -90, 90, 6) },
      { id: 'b3', label: '3. Perut bawah', points: arcPoints(0.35, 0.675, 0.31, 0.175, -90, 90, 6) },
    ],
  },
  {
    id: 'letter_c',
    title: 'Huruf C',
    symbol: 'C',
    category: 'huruf',
    categoryLabel: 'Huruf Besar',
    instruction: 'Buat lengkungan indah huruf C!',
    speechInstruction: 'Ayo jiplak huruf C untuk Ceri!',
    phonicsHint: 'C — Ce-ri 🍒',
    rewardEmoji: '🍒',
    rewardWord: 'Buah Ceri',
    strokes: [
      { id: 'c1', label: '1. Lengkung besar', points: arcPoints(0.54, 0.5, 0.28, 0.35, -45, -315, 10) },
    ],
  },
  {
    id: 'letter_d',
    title: 'Huruf D',
    symbol: 'D',
    category: 'huruf',
    categoryLabel: 'Huruf Besar',
    instruction: 'Jiplak tiang dan lengkung huruf D!',
    speechInstruction: 'Ayo jiplak huruf D untuk Domba!',
    phonicsHint: 'D — Dom-ba 🐑',
    rewardEmoji: '🐑',
    rewardWord: 'Domba Putih',
    strokes: [
      { id: 'd1', label: '1. Tiang lurus turun', points: lerpLine({ x: 0.3, y: 0.15 }, { x: 0.3, y: 0.85 }, 6) },
      { id: 'd2', label: '2. Perut besar', points: arcPoints(0.32, 0.5, 0.38, 0.35, -90, 90, 8) },
    ],
  },
  {
    id: 'letter_e',
    title: 'Huruf E',
    symbol: 'E',
    category: 'huruf',
    categoryLabel: 'Huruf Besar',
    instruction: 'Jiplak huruf E untuk Elang!',
    speechInstruction: 'Ayo jiplak huruf E untuk Elang!',
    phonicsHint: 'E — E-lang 🦅',
    rewardEmoji: '🦅',
    rewardWord: 'Burung Elang',
    strokes: [
      { id: 'e1', label: '1. Tiang lurus turun', points: lerpLine({ x: 0.32, y: 0.16 }, { x: 0.32, y: 0.84 }, 6) },
      { id: 'e2', label: '2. Palang atas', points: lerpLine({ x: 0.32, y: 0.16 }, { x: 0.68, y: 0.16 }, 4) },
      { id: 'e3', label: '3. Palang tengah', points: lerpLine({ x: 0.32, y: 0.5 }, { x: 0.62, y: 0.5 }, 4) },
      { id: 'e4', label: '4. Palang bawah', points: lerpLine({ x: 0.32, y: 0.84 }, { x: 0.68, y: 0.84 }, 4) },
    ],
  },
  {
    id: 'letter_f',
    title: 'Huruf F',
    symbol: 'F',
    category: 'huruf',
    categoryLabel: 'Huruf Besar',
    instruction: 'Jiplak huruf F dengan semangat!',
    speechInstruction: 'Ayo jiplak huruf F untuk Flamingo!',
    phonicsHint: 'F — Fla-mingo 🦩',
    rewardEmoji: '🦩',
    rewardWord: 'Burung Flamingo',
    strokes: [
      { id: 'f1', label: '1. Tiang lurus turun', points: lerpLine({ x: 0.32, y: 0.16 }, { x: 0.32, y: 0.84 }, 6) },
      { id: 'f2', label: '2. Palang atas', points: lerpLine({ x: 0.32, y: 0.16 }, { x: 0.68, y: 0.16 }, 4) },
      { id: 'f3', label: '3. Palang tengah', points: lerpLine({ x: 0.32, y: 0.5 }, { x: 0.62, y: 0.5 }, 4) },
    ],
  },

  // ANGKA
  {
    id: 'number_1',
    title: 'Angka 1',
    symbol: '1',
    category: 'angka',
    categoryLabel: 'Angka 1–5',
    instruction: 'Jiplak angka 1 lurus ke bawah!',
    speechInstruction: 'Ayo menulis angka satu!',
    phonicsHint: '1 — Sa-tu Roket 🚀',
    rewardEmoji: '🚀',
    rewardWord: 'Satu Roket',
    strokes: [
      { id: 'n1_1', label: '1. Topi miring', points: lerpLine({ x: 0.38, y: 0.28 }, { x: 0.52, y: 0.16 }, 3) },
      { id: 'n1_2', label: '2. Tiang lurus turun', points: lerpLine({ x: 0.52, y: 0.16 }, { x: 0.52, y: 0.84 }, 6) },
    ],
  },
  {
    id: 'number_2',
    title: 'Angka 2',
    symbol: '2',
    category: 'angka',
    categoryLabel: 'Angka 1–5',
    instruction: 'Ikuti lengkung dan alas angka 2!',
    speechInstruction: 'Ayo menulis angka dua!',
    phonicsHint: '2 — Du-a Bebek 🦆',
    rewardEmoji: '🦆',
    rewardWord: 'Dua Bebek',
    strokes: [
      {
        id: 'n2_1',
        label: '1. Leher bebek & turun',
        points: [
          ...arcPoints(0.5, 0.33, 0.19, 0.17, -155, 25, 6),
          ...lerpLine({ x: 0.67, y: 0.42 }, { x: 0.3, y: 0.84 }, 5),
        ],
      },
      { id: 'n2_2', label: '2. Alas datar', points: lerpLine({ x: 0.3, y: 0.84 }, { x: 0.72, y: 0.84 }, 4) },
    ],
  },
  {
    id: 'number_3',
    title: 'Angka 3',
    symbol: '3',
    category: 'angka',
    categoryLabel: 'Angka 1–5',
    instruction: 'Buat dua lengkungan angka 3!',
    speechInstruction: 'Ayo menulis angka tiga!',
    phonicsHint: '3 — Ti-ga Bintang ⭐',
    rewardEmoji: '⭐',
    rewardWord: 'Tiga Bintang',
    strokes: [
      { id: 'n3_1', label: '1. Lengkung atas', points: arcPoints(0.46, 0.33, 0.21, 0.17, -125, 90, 6) },
      { id: 'n3_2', label: '2. Lengkung bawah', points: arcPoints(0.46, 0.67, 0.22, 0.17, -90, 130, 6) },
    ],
  },
  {
    id: 'number_4',
    title: 'Angka 4',
    symbol: '4',
    category: 'angka',
    categoryLabel: 'Angka 1–5',
    instruction: 'Jiplak angka 4 seperti kursi!',
    speechInstruction: 'Ayo menulis angka empat!',
    phonicsHint: '4 — Em-pat Balon 🎈',
    rewardEmoji: '🎈',
    rewardWord: 'Empat Balon',
    strokes: [
      {
        id: 'n4_1',
        label: '1. Turun lalu belok kanan',
        points: [
          ...lerpLine({ x: 0.36, y: 0.18 }, { x: 0.28, y: 0.58 }, 4),
          ...lerpLine({ x: 0.28, y: 0.58 }, { x: 0.72, y: 0.58 }, 4),
        ],
      },
      { id: 'n4_2', label: '2. Tiang lurus turun', points: lerpLine({ x: 0.6, y: 0.16 }, { x: 0.6, y: 0.85 }, 6) },
    ],
  },
  {
    id: 'number_5',
    title: 'Angka 5',
    symbol: '5',
    category: 'angka',
    categoryLabel: 'Angka 1–5',
    instruction: 'Jiplak angka 5 langkah demi langkah!',
    speechInstruction: 'Ayo menulis angka lima!',
    phonicsHint: '5 — Li-ma Stroberi 🍓',
    rewardEmoji: '🍓',
    rewardWord: 'Lima Stroberi',
    strokes: [
      { id: 'n5_1', label: '1. Topi kanan ke kiri', points: lerpLine({ x: 0.68, y: 0.18 }, { x: 0.34, y: 0.18 }, 4) },
      {
        id: 'n5_2',
        label: '2. Turun dan perut buncit',
        points: [
          ...lerpLine({ x: 0.34, y: 0.18 }, { x: 0.34, y: 0.48 }, 3),
          ...arcPoints(0.47, 0.66, 0.23, 0.19, -120, 145, 7),
        ],
      },
    ],
  },

  // BENTUK DASAR
  {
    id: 'shape_circle',
    title: 'Lingkaran',
    symbol: '⭕',
    category: 'bentuk',
    categoryLabel: 'Bentuk Dasar',
    instruction: 'Jiplak lingkaran penuh searah panah!',
    speechInstruction: 'Ayo menggambar bentuk lingkaran!',
    phonicsHint: 'Lingkaran seperti Donat 🍩',
    rewardEmoji: '🍩',
    rewardWord: 'Donat Manis',
    strokes: [
      { id: 'sc_1', label: '1. Putar satu lingkaran', points: arcPoints(0.5, 0.5, 0.32, 0.32, -90, 270, 12) },
    ],
  },
  {
    id: 'shape_triangle',
    title: 'Segitiga',
    symbol: '🔺',
    category: 'bentuk',
    categoryLabel: 'Bentuk Dasar',
    instruction: 'Jiplak 3 sisi segitiga!',
    speechInstruction: 'Ayo menggambar bentuk segitiga!',
    phonicsHint: 'Segitiga seperti Tenda ⛺',
    rewardEmoji: '⛺',
    rewardWord: 'Tenda Kemah',
    strokes: [
      { id: 'st_1', label: '1. Sisi miring kiri', points: lerpLine({ x: 0.5, y: 0.16 }, { x: 0.2, y: 0.82 }, 5) },
      { id: 'st_2', label: '2. Alas datar', points: lerpLine({ x: 0.2, y: 0.82 }, { x: 0.8, y: 0.82 }, 5) },
      { id: 'st_3', label: '3. Sisi miring kanan', points: lerpLine({ x: 0.8, y: 0.82 }, { x: 0.5, y: 0.16 }, 5) },
    ],
  },
  {
    id: 'shape_square',
    title: 'Persegi',
    symbol: '🟦',
    category: 'bentuk',
    categoryLabel: 'Bentuk Dasar',
    instruction: 'Jiplak 4 sisi persegi sama panjang!',
    speechInstruction: 'Ayo menggambar bentuk persegi!',
    phonicsHint: 'Persegi seperti Kado 🎁',
    rewardEmoji: '🎁',
    rewardWord: 'Kotak Kado',
    strokes: [
      { id: 'sq_1', label: '1. Sisi atas', points: lerpLine({ x: 0.22, y: 0.22 }, { x: 0.78, y: 0.22 }, 4) },
      { id: 'sq_2', label: '2. Sisi kanan', points: lerpLine({ x: 0.78, y: 0.22 }, { x: 0.78, y: 0.78 }, 4) },
      { id: 'sq_3', label: '3. Sisi bawah', points: lerpLine({ x: 0.78, y: 0.78 }, { x: 0.22, y: 0.78 }, 4) },
      { id: 'sq_4', label: '4. Sisi kiri', points: lerpLine({ x: 0.22, y: 0.78 }, { x: 0.22, y: 0.22 }, 4) },
    ],
  },

  // GARIS PRA-MENULIS
  {
    id: 'line_zigzag',
    title: 'Garis Zig-Zag',
    symbol: '⚡',
    category: 'garis',
    categoryLabel: 'Pra-Menulis',
    instruction: 'Ikuti jalur petir zig-zag!',
    speechInstruction: 'Ayo ikuti garis zig-zag!',
    phonicsHint: 'Melatih kelenturan tangan ⚡',
    rewardEmoji: '🦋',
    rewardWord: 'Kupu-Kupu Ajaib',
    strokes: [
      {
        id: 'zz_1',
        label: '1. Naik turun zig-zag',
        points: [
          ...lerpLine({ x: 0.12, y: 0.72 }, { x: 0.32, y: 0.26 }, 4),
          ...lerpLine({ x: 0.32, y: 0.26 }, { x: 0.52, y: 0.72 }, 4),
          ...lerpLine({ x: 0.52, y: 0.72 }, { x: 0.72, y: 0.26 }, 4),
          ...lerpLine({ x: 0.72, y: 0.26 }, { x: 0.88, y: 0.72 }, 4),
        ],
      },
    ],
  },
];
