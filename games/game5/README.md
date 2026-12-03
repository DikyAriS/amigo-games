# AGIMO Finger-Count — Kebun Buah Berhitung Jari 🖐️🍎

Game edukasi ke-5 dalam ekosistem **AGIMO Motion-Edu** untuk berlatih berhitung konkret 1–10, pengelompokan 5+N, penjumlahan, dan pengurangan dengan **mengangkat jumlah jari asli (1 atau 2 tangan)** di depan webcam.

## Fitur Utama
- **Deteksi 2 Tangan (MediaPipe `numHands: 2`)**: Menghitung jari terangkat dari 1 atau 2 tangan (0–10 jari) dengan smoothing anti-jitter dan lingkaran konfirmasi tahan 0.85 detik.
- **4 Mode Kebun Buah**: Hitung 1 Tangan (1–5), Hitung 2 Tangan (6–10), Penjumlahan Jari, dan Pengurangan Jari.
- **Mode Fallback Lengkap**: Tombol angka `1–10` di layar dan tombol keyboard `1–9`, `0` (=10).

## Cara Menjalankan
```bash
cd /home/kaii/project/agimo/game5
npm run dev -- --host 127.0.0.1
```
Buka `http://127.0.0.1:5177` di browser.
