# AGIMO Step-Hero — Motion-Controlled Sequencing Game 🐠✋

Game edukasi interaktif ketiga dari rangkaian **AGIMO Motion-Edu**, dirancang khusus untuk anak-anak dengan kontrol gerakan tangan (*webcam hand tracking* via MediaPipe Vision) dan visual kartun bawah laut berkualitas tinggi yang 100% identik dengan desain referensi tablet.

---

## 🌟 Fitur Utama & Kepatuhan Desain

1. **Bezel Tablet Kartun Hijau (100% Identik dengan Referensi)**:
   - Dikelilingi bingkai tablet kartun hijau cerah ber-sudut lengkung tebal (*soft rounded bezel*) dengan garis tepi hitam (*bold black border*).
   - Fitur bezel kiri ala tablet landscape: lubang lensa kamera webcam dan slot speaker/mikrofon.
   - Layar kaca 16:9 beresolusi tinggi dengan garis tepi hitam di dalam tablet.

2. **Dunia Bawah Laut (Underwater Cartoon Theme)**:
   - Permukaan air bergelombang (*wavy waterline*) dengan transisi warna cyan/aqua.
   - Kolom air laut biru jernih dengan sinar matahari kaustik (*caustic sun rays*) dan gelembung udara mengambang (*ambient bubbles*).
   - Dasar laut berupa bukit pasir hangat (*warm sand dunes*) berbintik batu kerikil dan batuan karang di kiri bawah.
   - Rumput laut hijau kartun (*lush green seaweed kelp*) yang melambai anggun mengikuti arus air secara sinusoidal.

3. **Bilah Instruksi & Tombol Audio (🔊 Text-To-Speech)**:
   - Terletak di kiri atas layar: `"Put the letters in order alphabetical order."` (atau instruksi materi terpilih).
   - Dilengkapi tombol speaker audio biru kartun 🔊 yang jika diklik atau disentuh akan melafalkan instruksi secara lantang dan jelas menggunakan Web Speech Synthesis.

4. **Slot Ikan Putih (Top Row Target Slots)**:
   - Baris atas terdiri dari 4 slot berbentuk ikan kartun putih menghadap ke kanan lengkap dengan sirip punggung, sirip ekor berlekuk, senyuman manis, dan mata ramah.
   - Memiliki petunjuk nomor urutan bertitik (*dashed indicator*) saat kosong.
   - Berpendar halus (*hover glow*) saat ikan ungu didekatkan ke atasnya.

5. **Ikan Ungu yang Dapat Dipindah (Bottom Row Draggable Cards)**:
   - Baris bawah berisi ikan ungu cerah dengan huruf/angka/ilustrasi tebal berwarna putih (seperti huruf `r`, `p`, `q`, `s` yang teracak seperti pada gambar referensi).
   - Mengikuti gerakan tangan atau mouse secara responsif dan presisi.
   - Membesar halus (1.12x) dan memunculkan bayangan lembut di dasar laut saat dipegang (*lift shadow*).

6. **Sistem Validasi Urutan yang Akurat**:
   - Deteksi slot tujuan berdasarkan jarak dan koordinat normalisasi.
   - Kartu benar: langsung terkunci (*locked*) ke slot ikan putih, memainkan nada akord ceria (*triumphant chime*), memancarkan bintang keemasan dan gelembung air, serta menambah skor dan kombo *streak*.
   - Kartu salah: slot bergoyang halus (*friendly shake*), kartu kembali meluncur mulus ke posisi asalnya di atas pasir dengan bunyi kartun yang ramah (*boing/whoosh*), tanpa membuat anak merasa dihukum.

7. **Menu Ekosistem AGIMO (Suite Hub Switcher)**:
   - Terintegrasi penuh dengan ekosistem AGIMO Motion-Edu:
     - 🎈 **Game 1**: AGIMO Pop-Learn (Balon Matematika & Huruf)
     - 🦖 **Game 2**: AGIMO Sort-Master (Kategorisasi Bentuk & Makhluk Hidup)
     - 🐠 **Game 3**: AGIMO Step-Hero (Urutan Huruf, Angka, Daur Hidup & Pola)

---

## 🎮 Kontrol Gerakan Tangan (Webcam Hand Tracking)

Game dapat dimainkan seutuhnya tanpa menyentuh keyboard maupun mouse:

1. **☝️ Virtual Hand Cursor (Ujung Telunjuk)**:
   - Posisi ujung telunjuk (Landmark 8) dipetakan ke layar secara *mirrored*.
   - Filter **Adaptive Exponential Moving Average (EMA)** menghilangkan jitter tangan anak-anak agar stabil saat membidik.
   - Dirender sebagai **sarung tangan kartun putih klasik** dengan lipatan jahitan dan manset pergelangan tangan.

2. **👌 Pinch Gesture (Jepit Jempol & Telunjuk)**:
   - Arahkan sarung tangan ke ikan ungu di dasar laut, lalu rapatkan ibu jari dan telunjuk.
   - Ikan ungu akan terangkat dan mengikuti gerakan tangan ke mana pun diarahkan.
   - Dilengkapi cincin kilau keemasan (*golden sparkle burst*) saat melakukan jepit.

3. **🎯 Meletakkan Ikan ke Slot (Drop)**:
   - Bawa ikan ungu ke slot ikan putih di baris atas.
   - Buka kembali jari (lepaskan pinch) untuk meletakkan ikan ke slot.

4. **🖱️ Mode Fallback Mouse**:
   - Jika webcam tidak tersedia atau izin kamera ditolak, game otomatis menyediakan mode mouse: gerakkan mouse untuk mengarahkan sarung tangan, klik kiri dan tahan untuk pinch/drag, dan lepas klik untuk drop.

---

## 📚 Materi Akademis & Level

1. **Urutan Alfabet (Reference Level `alphabet_pqrs`)**:
   - Mengurutkan huruf `r`, `p`, `q`, `s` menjadi `p - q - r - s` (identik 100% dengan screenshot referensi).
   - Tersedia juga alfabet dasar `A - B - C - D`.

2. **Urutan Angka (Number Sequencing)**:
   - Mengurutkan angka kecil ke besar (1 – 4).
   - Mengurutkan angka besar ke kecil / mundur (8 – 5).

3. **Susun Kata (Word Builder)**:
   - Menyusun huruf acak `U - B - K - U` menjadi kata bermakna `B - U - K - U`.
   - Menyusun huruf acak `A - I - N - K` menjadi `I - K - A - N`.

4. **Tahapan Pertumbuhan Kupu-Kupu (Metamorfosis)**:
   - Mengurutkan 4 tahapan daur hidup alami dengan ilustrasi kartun custom:
     1. 🥚 **Telur** di atas daun
     2. 🐛 **Ulat** hijau menggemaskan
     3. 🪵 **Kepompong** bergantung di ranting
     4. 🦋 **Kupu-Kupu** bersayap warna-warni

5. **Pola Logika (Pattern Completion)**:
   - Mengurutkan pola berulang secara visual (Lingkaran Merah → Lingkaran Biru → Lingkaran Merah → Lingkaran Biru).

---

## 🚀 Cara Menjalankan di Debian Linux

### 1. Masuk ke Direktori Proyek
```bash
cd /home/kaii/project/agimo/game3
```

### 2. Jalankan Development Server
```bash
npm run dev -- --host 127.0.0.1
```
Akses game di browser melalui URL yang tampil, biasanya:
👉 **`http://127.0.0.1:5173`** atau **`http://localhost:5173`**

### 3. Build & Production Preview
```bash
npm run build
npm run preview -- --host 127.0.0.1
```
