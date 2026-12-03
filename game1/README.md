# AGIMO Pop-Learn — Motion-Controlled Educational Game 🎈✋

Game edukasi interaktif berbasis webcam yang dikembangkan untuk anak-anak dengan kontrol gerakan tangan real-time (MediaPipe Vision Hand Landmarker) dan rendering visual 2D bertema kartun musim dingin yang identik dengan desain referensi.

---

## 🚀 Cara Menjalankan di Debian Linux

### 1. Prasyarat
- Node.js (v18 ke atas)
- Browser Chromium, Google Chrome, atau Mozilla Firefox
- Webcam laptop / USB webcam

### 2. Menjalankan Development Server
Buka terminal di direktori proyek ini (`/home/kaii/project/agimo/game1`) dan jalankan:

```bash
npm install
npm run dev -- --host 127.0.0.1
```

Server lokal akan aktif di:
👉 **`http://127.0.0.1:5173`** atau **`http://localhost:5173`**

> **Catatan Penting Keamanan Browser**: Akses webcam (`getUserMedia`) memerlukan secure context. Mengakses melalui `http://127.0.0.1:5173` atau `http://localhost:5173` diperlakukan sebagai secure context oleh Chromium/Firefox di Linux.

---

## 🎮 Mekanisme Kontrol & Gesture

Game dapat dimainkan sepenuhnya oleh satu orang di depan laptop tanpa keyboard maupun mouse:

1. **☝️ Virtual Hand Cursor (Ujung Telunjuk)**:
   - Sistem mendeteksi tangan pemain secara real-time.
   - Posisi ujung telunjuk (Landmark 8) dipetakan ke layar dalam tampilan *mirrored* yang natural.
   - Dilengkapi **Exponential Moving Average (EMA) Adaptive Filtering** untuk menghilangkan jitter namun tetap responsif.
   - Cursor dirender berupa **sarung tangan kartun putih klasik** (identik dengan referensi visual).

2. **👌 Pinch Gesture (Sentuhan Ibu Jari & Telunjuk)**:
   - Jarak antara ujung ibu jari (Landmark 4) dan ujung telunjuk (Landmark 8) dinormalisasi terhadap ukuran tangan (jarak pergelangan ke pangkal jari tengah), sehingga sensitivitas stabil baik pemain dekat maupun jauh dari webcam.
   - Dilengkapi **Hysteresis Thresholding** dan **Edge-Trigger Detection** agar 1 pinch hanya memecahkan 1 balon.
   - Animasi visual: Jempol bergerak menyentuh telunjuk disertai cincin cahaya keemasan (*sparkle pulse*).

3. **🎈 Memecahkan Balon (Balloon Popping)**:
   - Arahkan cursor sarung tangan ke balon target.
   - Balon membesar halus (*hover scale*) dan menampilkan aura kilau keemasan (*sunburst light rays*).
   - Lakukan gesture pinch untuk memecahkan balon!
   - Efek suara pop synthesized + pecahan karet balon, bintang, dan cincin asap meluncur.

4. **🖱️ Mode Fallback Mouse**:
   - Jika webcam sedang tidak tersedia atau dalam pengujian cepat, pemain dapat menggerakkan mouse untuk mengarahkan sarung tangan dan klik mouse / tahan untuk melakukan pinch.

---

## 🎨 Visual & Art Direction (Identik dengan image.png)

- **Lanskap Musim Dingin Kartun**:
  - Langit biru cerah dengan awan putih lembut melayang perlahan.
  - Puncak gunung bersalju warna lavender/ungu di kejauhan.
  - Perbukitan salju bergelombang dengan bayangan biru lembut.
  - Deretan pohon cemara kartun bertumpuk salju putih.
  - Boneka salju menggemaskan di sisi kiri lengkap dengan topi bowler gelap, pita biru, syal biru yang bergoyang, hidung wortel, mata batu bara, dan kancing biru.
  - Banner coral/pink di bagian bawah: *"Learn Math by Popping Balloons"* / *"Learn Letters by Popping Balloons"*.

- **Papan Kayu Pertanyaan**:
  - Papan kayu bertekstur pahatan kartun dengan plat merah terang dan teks tebal putih berbayang 3D di bagian atas-tengah layar.

- **Balon 3D Berkilau (Glossy 3D Balloons)**:
  - Balon lonjong proporsional dengan simpul di bagian bawah dan tali tipis melengkung yang bergoyang lembut.
  - Gradasi warna cerah (Merah, Ungu, Hijau, Kuning, Oranye, Biru, Pink, Cyan).
  - Sorotan kilau lengkung putih (*specular crescent*) di tepi atas-kiri dan rim highlight di kanan-bawah.
  - Huruf dan angka tebal putih timbul (*3D embossed*) dengan bayangan kedalaman.
  - Efek pancaran sinar keemasan (*sunburst rays*) saat diarahkan.

- **Tombol Glossy Red X & HUD**:
  - Tombol tutup/jeda lingkaran merah glossy di kanan atas.
  - Badge target melingkar di kiri atas dengan cincin progress persentase (%).

---

## 🔊 Sistem Audio Synthesizer (Web Audio API)

Game menggunakan Web Audio API murni (tanpa file audio eksternal) sehingga instan dan bebas latensi:
- **Suara Pecah Balon**: Simulasi akustik pop fisik (dentuman resonansi udara + snap getaran karet).
- **Jawaban Benar**: Melodi arpeggio C-Mayor naik yang ceria dan membahagiakan.
- **Jawaban Kurang Tepat**: Bunyi kartun *boing* lembut yang ramah untuk anak-anak.
- **Pinch & Hover**: Resonansi tactile pop dan sparkle ring.
- **Musik Latar (BGM)**: Melodi marimba/music box pentatonik lembut yang dapat dinyalakan/dimatikan.

---

## 📚 Mode Pembelajaran

1. **Penjumlahan (0–10)**: Soal tambah sederhana untuk anak SD/TK.
2. **Pengurangan (0–10)**: Soal pengurangan dengan hasil selalu positif.
3. **Campuran Matematika**: Soal tambah dan kurang bergantian secara acak.
4. **Huruf Alfabet (A–Z)**: Mode pengenalan huruf (meniru langsung teks *"TOUCH LETTER 'B'"* pada referensi).

---

## 📁 Struktur Kode

```
src/
├── assets/
├── audio/
│   └── soundManager.ts       # Synthesizer Web Audio API
├── components/
│   ├── BottomBanner.tsx      # Banner bawah bertema kartun
│   ├── CameraSetupScreen.tsx # Layar kalibrasi webcam & uji pinch
│   ├── GameView.tsx          # Koordinator gameplay utama
│   ├── PauseScreen.tsx       # Menu jeda
│   ├── ResultScreen.tsx      # Layar kemenangan & confetti
│   ├── StartScreen.tsx       # Menu pemilihan mode permainan
│   ├── TopHeader.tsx         # HUD: Wooden plaque, Badge %, Skor, Tombol X
│   └── WebcamPiP.tsx         # Mini webcam picture-in-picture
├── game/
│   ├── backgroundRenderer.ts # Render lanskap salju, gunung, boneka salju
│   ├── balloonRenderer.ts    # Render balon glossy 3D & efek sunburst
│   ├── gameEngine.ts         # Game loop 60 FPS, collision & state
│   ├── handCursorRenderer.ts # Render sarung tangan kartun putih
│   ├── particleSystem.ts     # Partikel pop balon & bintang
│   └── questionGenerator.ts  # Generator soal matematika & alfabet
├── styles/
│   └── main.css              # Style kartu kartun, tombol glossy, responsif 16:9
├── types/
│   └── game.ts               # Type definitions TypeScript
├── vision/
│   └── handDetector.ts       # MediaPipe HandLandmarker wrapper & filter
├── App.tsx
└── main.tsx
```
