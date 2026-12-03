# AGIMO Sign-Hero — Taman Isyarat Ceria 🤟🌟

Game edukasi ke-8 dalam ekosistem **AGIMO Motion-Edu** untuk mengenalkan bahasa isyarat dasar (angka `1–5`, huruf dasar `A, B, L, O, Y`, dan isyarat salam sehari-hari `Halo`, `Oke`, `Bagus`, `Sayang`) menggunakan deteksi pose 21 landmark tangan MediaPipe atau Simulator Tangan Virtual interaktif.

## Fitur Utama
- **Umpan Balik Per-Jari Real-Time**: Setiap jari pada tangan berubah menjadi hijau saat posisinya sudah sesuai target isyarat.
- **3 Kelas Pembelajaran Inklusif**: Isyarat Angka (1–5), Huruf Dasar (A, B, L, O, Y), dan Salam & Komunikasi Harian.
- **Simulator Tangan Virtual (Mode Mouse)**: Tanpa webcam pun pengguna tetap dapat menyusun posisi tiap jari secara interaktif di layar.

## Cara Menjalankan
```bash
cd /home/kaii/project/agimo/game8
npm run dev -- --host 127.0.0.1
```
Buka `http://127.0.0.1:5180` di browser.
