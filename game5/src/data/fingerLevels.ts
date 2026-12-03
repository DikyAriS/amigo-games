import { FingerLevel, FingerRound, OrchardItemKind } from '../types/game';

const KINDS: OrchardItemKind[] = ['apple', 'orange', 'strawberry', 'chick', 'butterfly', 'star'];

const KIND_LABELS: Record<OrchardItemKind, string> = {
  apple: 'apel merah',
  orange: 'jeruk manis',
  strawberry: 'stroberi segar',
  chick: 'anak ayam lucu',
  butterfly: 'kupu-kupu cantik',
  star: 'bintang emas',
};

function buildOneHandRounds(): FingerRound[] {
  const targets = [3, 1, 4, 2, 5, 3, 2, 4];
  return targets.map((n, idx) => {
    const kind = KINDS[idx % KINDS.length];
    return {
      id: `oh_${idx}`,
      kind,
      leftCount: n,
      rightCount: 0,
      answer: n,
      promptText: `Ada berapa ${KIND_LABELS[kind]} di keranjang?`,
      speechText: `Hitung ada berapa ${KIND_LABELS[kind]}, lalu angkat jarimu!`,
    };
  });
}

function buildTwoHandsRounds(): FingerRound[] {
  const targets = [6, 8, 7, 10, 9, 6, 8, 7];
  return targets.map((n, idx) => {
    const kind = KINDS[(idx + 1) % KINDS.length];
    return {
      id: `th_${idx}`,
      kind,
      leftCount: 5,
      rightCount: n - 5,
      answer: n,
      promptText: `Hitung 2 kotak buah (5 + ${n - 5})!`,
      speechText: `Ada lima dan ${n - 5} ${KIND_LABELS[kind]}. Angkat kedua tanganmu!`,
    };
  });
}

function buildAdditionRounds(): FingerRound[] {
  const pairs: Array<[number, number]> = [
    [2, 1],
    [2, 3],
    [3, 2],
    [4, 2],
    [3, 4],
    [5, 3],
    [4, 5],
    [5, 5],
  ];
  return pairs.map(([a, b], idx) => {
    const kind = KINDS[(idx + 2) % KINDS.length];
    return {
      id: `add_${idx}`,
      kind,
      leftCount: a,
      rightCount: b,
      operator: '+',
      answer: a + b,
      promptText: `${a} + ${b} = berapa ya?`,
      speechText: `Berapa ${a} ditambah ${b}? Tunjukkan dengan jarimu!`,
    };
  });
}

function buildSubtractionRounds(): FingerRound[] {
  const pairs: Array<[number, number]> = [
    [4, 1],
    [5, 2],
    [6, 2],
    [7, 3],
    [8, 3],
    [9, 4],
    [7, 2],
    [10, 4],
  ];
  return pairs.map(([a, b], idx) => {
    const kind = KINDS[(idx + 3) % KINDS.length];
    return {
      id: `sub_${idx}`,
      kind,
      leftCount: a,
      rightCount: b,
      operator: '-',
      answer: a - b,
      promptText: `${a} - ${b} = sisa berapa?`,
      speechText: `Ada ${a} ${KIND_LABELS[kind]}, diambil ${b}. Sisa berapa?`,
    };
  });
}

export const FINGER_LEVELS: FingerLevel[] = [
  {
    id: 'one_hand',
    title: 'Hitung 1 Tangan (1–5)',
    badge: '1–5 Jari',
    description: 'Menghitung buah & hewan kebun dengan mengangkat 1 sampai 5 jari.',
    instruction: 'Angkat 1–5 jari sesuai jumlah di keranjang!',
    rounds: buildOneHandRounds(),
  },
  {
    id: 'two_hands',
    title: 'Hitung 2 Tangan (6–10)',
    badge: '6–10 Jari',
    description: 'Belajar kelompok 5 + N dengan mengangkat jari dari kedua tangan.',
    instruction: 'Gunakan kedua tangan untuk menghitung 6 sampai 10!',
    rounds: buildTwoHandsRounds(),
  },
  {
    id: 'addition',
    title: 'Penjumlahan Jari',
    badge: 'Tambah (+)',
    description: 'Gabungkan dua keranjang buah dan tunjukkan jumlahnya dengan jari.',
    instruction: 'Jumlahkan kedua keranjang lalu angkat jarimu!',
    rounds: buildAdditionRounds(),
  },
  {
    id: 'subtraction',
    title: 'Pengurangan Jari',
    badge: 'Kurang (-)',
    description: 'Hitung sisa buah setelah sebagian diambil dari keranjang.',
    instruction: 'Hitung sisa buah lalu tunjukkan jumlah jarimu!',
    rounds: buildSubtractionRounds(),
  },
];
