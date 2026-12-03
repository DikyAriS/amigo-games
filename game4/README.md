# AGIMO Trace-Magic — Studio Lukis Ajaib 🪄✋

Game edukasi ke-4 dalam ekosistem **AGIMO Motion-Edu** untuk melatih kemampuan pra-menulis (*pre-writing*), menulis huruf besar (`A–F`), angka (`1–5`), bentuk dasar, dan garis pra-menulis dengan kontrol gerakan tangan di udara (*webcam hand tracking*).

## Fitur Utama
- **MediaPipe Hand Landmarker (Offline)**: Menggunakan model lokal di `/models/hand_landmarker.task` dan `/wasm` dengan filter *Adaptive EMA*.
- **2 Mode Kontrol Ramah Anak**:
  - **Mode Jepit / Tahan**: Pinch ibu jari & telunjuk (atau klik-tahan mouse) untuk mengaktifkan kuas ajaib.
  - **Mode Sentuh Mudah**: Cukup gerakkan ujung telunjuk/mouse mengikuti kunang-kunang pemandu.
- **Studio Lukis Ajaib**: Kanvas easel kayu hangat, panduan kunang-kunang animasi, 4 pilihan warna kuas bercahaya, efek partikel, dan audio TTS bahasa Indonesia.
- **Progres Tersimpan**: Menyimpan bintang dan skor terbaik ke `localStorage`.

## Cara Menjalankan
```bash
cd /home/kaii/project/agimo/game4
npm run dev -- --host 127.0.0.1
```
Buka `http://127.0.0.1:5176` di browser.
