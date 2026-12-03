# AGIMO Motion-Edu — Amigo Games (Portal 8 Game) 🎮🖐️

Satu repositori terpadu yang menggabungkan **Game 1 hingga Game 8** ke dalam satu portal edukasi interaktif dengan kontrol gerakan tangan (*webcam hand-tracking* MediaPipe offline) serta mode fallback mouse/keyboard/simulator.

## Struktur Proyek

```text
amigo-games/
├── src/                  # Portal utama & dashboard pemilih 8 game
├── games/
│   ├── game1/            # AGIMO Pop-Learn (Matematika & Huruf)
│   ├── game2/            # AGIMO Sort-Master (Kategorisasi & Sains)
│   ├── game3/            # AGIMO Step-Hero (Urutan & Pola)
│   ├── game4/            # AGIMO Trace-Magic (Pra-Menulis & Jiplak)
│   ├── game5/            # AGIMO Finger-Count (Berhitung Jari 1–10)
│   ├── game6/            # AGIMO Match-Link (Jam Analog & Bilingual)
│   ├── game7/            # AGIMO Balance-Quest (Timbangan & Pecahan)
│   └── game8/            # AGIMO Sign-Hero (Bahasa Isyarat Dasar)
├── shared/               # Utilitas & konfigurasi Vite bersama untuk seluruh game
├── public/
│   ├── models/           # Model MediaPipe hand_landmarker.task (1 salinan bersama)
│   └── wasm/             # Runtime WASM MediaPipe lokal (1 salinan bersama)
├── scripts/              # Script build & sinkronisasi game ke portal
└── docs/references/      # Referensi desain visual awal
```

## Instalasi & Menjalankan

```bash
npm install
npm run dev -- --host 127.0.0.1
```

Lalu buka **`http://127.0.0.1:5173`** di browser.

## Perintah Penting

- `npm run dev` — Otomatis sinkronisasi bundle game yang berubah lalu menjalankan server portal.
- `npm run build` — Mem-build ulang `games/game1..game8` ke `public/games/` dan mem-build portal produksi ke `dist/`.
- `npm run typecheck` — Menjalankan TypeScript typecheck untuk portal dan seluruh 8 game.
- `npm test` — Menjalankan unit test inti controller & kamera (`scripts/controllerCore.test.ts`).
- `npm run sync-games` — Memaksa build ulang seluruh `games/game1..game8` ke `public/games/`.

## Fitur Kontrol Tangan & Kamera Lebar

- **Kamera 16:9 Bebas Crop**: Meminta resolusi 16:9 (`1280×720` ideal dengan fallback aman) serta menyesuaikan rasio preview dan PiP tanpa pemotongan sisi.
- **Zona Gerak Nyaman & Kalibrasi 1-Klik**: Gerakan tangan di dalam kotak zona nyaman (`reachGain` default `1.75x`, dapat diatur `1.0x–2.4x` dan dipusatkan ke posisi tangan kapan saja) memetakan 100% area layar tanpa membuat tangan keluar frame.
- **One-Euro Filter & Grace Hold**: Responsif saat tangan digerakkan cepat, stabil saat membidik/menjepit, dan tetap mempertahankan drag selama jeda pelacakan singkat (`160ms`).
