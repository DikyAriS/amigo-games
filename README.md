# AGIMO Motion-Edu — Dashboard Terpadu 8 Game 🎮🖐️

Satu website terpadu yang menggabungkan **Game 1 hingga Game 8** ke dalam satu portal menu interaktif dengan kontrol gerakan tangan (*webcam hand-tracking* MediaPipe offline) serta mode fallback mouse/keyboard/simulator.

## Daftar Game di Portal
1. **Game 1 — AGIMO Pop-Learn** (`🎈`): Pecahkan balon matematika & huruf A–Z.
2. **Game 2 — AGIMO Sort-Master** (`🦖`): Pilah bangun datar, hewan, tumbuhan & lawan kata.
3. **Game 3 — AGIMO Step-Hero** (`🐠`): Urutkan huruf, angka, susun kata, dan metamorfosis.
4. **Game 4 — AGIMO Trace-Magic** (`🪄`): Jiplak huruf, angka, bentuk dasar & garis pra-menulis.
5. **Game 5 — AGIMO Finger-Count** (`🖐️`): Berhitung konkret 1–10 dengan mengangkat jari asli.
6. **Game 6 — AGIMO Match-Link** (`🌈`): Tarik kabel pelangi (jam analog, bilingual ID–EN, panca indra).
7. **Game 7 — AGIMO Balance-Quest** (`⚖️`): Timbangan fisika, perbandingan `< = >`, dan pecahan pizza/kue.
8. **Game 8 — AGIMO Sign-Hero** (`🤟`): Belajar bahasa isyarat angka, huruf dasar, dan salam.

## Cara Menjalankan Semua Game (1 Server Saja)
```bash
cd /home/kaii/project/agimo
npm run dev -- --host 127.0.0.1
```
Lalu buka **`http://127.0.0.1:5173`** di browser!

## Memperbarui Bundle Game (Jika Ada Perubahan di game1..game8)
```bash
cd /home/kaii/project/agimo
npm run build:all
```
Perintah ini otomatis mem-build ulang `game1`–`game8` ke `public/games/game1..game8/` lalu mem-build portal utama.
