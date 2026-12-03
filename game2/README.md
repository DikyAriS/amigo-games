# AGIMO Sort-Master (Pilah dan Kelompokkan)
### Motion-Controlled Educational Classification Game for Children

Game edukasi interaktif kedua dari **AGIMO Motion-Edu Suite** yang dirancang dengan kontrol gerakan tangan bebas sentuh (*touchless webcam hand-tracking*) menggunakan **MediaPipe Hand Landmarker** dan **Web Audio API**.

Visual dan art direction permainan ini 100% dibuat mengikuti estetika kartun edukasi premium dengan referensi [image.png](file:///home/kaii/project/agimo/game2/image.png):
- Papan tanda kayu berpasak sekrup dengan plakat putih & tombol speaker audio.
- Karakter monster biru (*blue creature*) interaktif dengan gigi kartun segitiga, mata ekspresif yang melirik ke objek/tangan, dan animasi mengunyah saat disuapi makanan/benda yang benar.
- Tiga hati merah glossy (❤️ ❤️ ❤️) sebagai indikator nyawa.
- Banner instruksi abu-abu melengkung dengan tombol pelafalan suara.
- Latar belakang pastel mint yang sejuk dengan daun monstera tropis dan perbukitan kartun lembut.

---

## 🎮 Fitur Utama & Gameplay

1. **AI Hand Tracking & Smoothing (MediaPipe Tasks Vision)**
   - Menggunakan ujung jari telunjuk (*index finger tip*) sebagai kursor virtual.
   - Dilengkapi *Adaptive Exponential Moving Average (EMA)* smoothing untuk gerakan yang responsif namun bebas getaran (*anti-jitter*).
   - Menggunakan model lokal offline di `/models/hand_landmarker.task` dan `/wasm`.
2. **Pinch & Drag-and-Drop Gestures**
   - **Pick up**: Dekatkan telunjuk ke objek di tengah dan lakukan pinch (👌 satukan ibu jari dan telunjuk). Objek membesar sedikit dan mengeluarkan bayangan mengangkat.
   - **Move**: Geser tangan ke kategori tujuan. Monster di sudut/sisi akan membuka mulutnya menyambut makanan saat objek mendekat.
   - **Drop**: Lepaskan pinch di atas kategori.
3. **Feedback Ramah Anak**
   - **Jawaban Benar**: Monster melahap objek (*chomping animation*), efek remahan makanan & ledakan bintang perayaan (*confetti burst*), suara kunyah (*nom nom*), dan penambahan skor +100!
   - **Jawaban Salah**: Monster menggelengkan kepala (*gentle shake head*), suara kartun yang bersahabat (*boing*), dan objek meluncur kembali secara halus ke tengah tanpa hukuman yang membuat anak cemas.
4. **Narasi Suara Text-to-Speech (TTS)**
   - Anak dapat menekan tombol speaker di setiap kategori atau banner atas untuk mendengarkan pelafalan nama objek dan kategori dalam bahasa Indonesia.
5. **Mode Mouse Fallback**
   - Mendukung klik & seret mouse langsung pada kanvas jika webcam tidak tersedia atau untuk pengujian cepat.

---

## 📚 4 Materi Akademis (Kurikulum SD)

1. **Level 1 — Bangun Datar (Bentuk Geometris)**
   - *Layout 4 Sudut (100% Identik dengan image.png)*: Segitiga (Triangles), Segi Enam (Hexagons), Persegi Panjang (Rectangles), Persegi (Squares).
2. **Level 2 — Hewan & Tumbuhan (Flora & Fauna)**
   - *Layout 2 Sisi*: Kucing, Ikan, Ayam, Kupu-kupu, Sapi vs Bunga, Pohon, Rumput, Mangga, Padi.
3. **Level 3 — Benda Hidup & Benda Mati**
   - *Layout 2 Sisi*: Kucing, Burung, Ikan, Pohon vs Meja, Batu Kali, Buku, Kursi Kayu.
4. **Level 4 — Pasangan Kata (Lawan Kata)**
   - *Layout 2 Sisi*: Besar/Panas (Matahari, Api, Gajah) vs Kecil/Dingin (Es Batu, Semut, Salju).

---

## 🚀 Cara Menjalankan di Linux (Debian)

### 1. Masuk ke direktori game:
```bash
cd /home/kaii/project/agimo/game2
```

### 2. Jalankan development server:
```bash
npm run dev
```
Buka browser di URL: `http://localhost:5174` (atau `http://127.0.0.1:5174`).

### 3. Build produksi:
```bash
npm run build
npm run preview
```

---

## 📂 Struktur Proyek

```
game2/
├── index.html                   # Entry point HTML 16:9
├── package.json                 # Dependency & scripts
├── vite.config.ts               # Vite configuration (port 5174)
├── tsconfig.json                # TypeScript settings
├── image.png                    # Referensi desain visual 100%
├── public/
│   ├── models/                  # MediaPipe HandLandmarker model offline (.task)
│   └── wasm/                    # WebAssembly tasks-vision binaries offline
└── src/
    ├── main.tsx                 # React entry point
    ├── App.tsx                  # Master View Manager (Hub, Sort-Master, Pop-Learn)
    ├── types/                   # TypeScript interfaces (game & sortMaster)
    ├── vision/
    │   └── handDetector.ts      # MediaPipe Hand Landmark & Pinch Detector
    ├── audio/
    │   └── soundManager.ts      # Web Audio Synthesizer & Speech Synthesis
    ├── components/
    │   └── AgimoHub.tsx         # AGIMO Motion-Edu Portal / Game Launcher
    ├── games/
    │   ├── sortMaster/          # Game Sort-Master (Pilah & Kelompokkan)
    │   │   ├── academicDataset.ts
    │   │   ├── itemIllustrations.ts
    │   │   ├── sortMasterRenderer.ts
    │   │   ├── sortMasterEngine.ts
    │   │   └── components/
    │   └── popLearn/            # Game Pop-Learn (Pecahkan Balon - Utuh & Berfungsi)
    └── styles/
        └── sortMaster.css       # Styling visual kartun premium
```
