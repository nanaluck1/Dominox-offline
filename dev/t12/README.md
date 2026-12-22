# Patch T12 — Kartu BALAK, input poin lewat modul angka, kata "ronde"

Basis: `index.html` 2.43.0 → `index-t12-ronde.html`.
```
python3 dev/t12/apply_t12.py index.html index-t12-ronde.html
```
1. **Kartu balak**: centang "Balak Berjalan" & "OTOMATIS" dihapus dari layar; balak berjalan selalu otomatis
   (ronde 1 = balak 0, lalu 1…6, kembali 0; ORADO: mulai 0 tiap set). Kartu menampilkan gambar batu balak n-n,
   "BALAK n" dan "Ronde n · berganti setelah input skor". Denda/pelanggaran tidak memajukan balak.
2. **Input poin**: kotak input & tombol "+ TAMBAH RONDE" disembunyikan. Ketuk angka skor tim → modul angka
   (INPUT POIN · TIM …, Ronde · Balak · Skor sekarang, 0–9, C, ⌫, BATAL, SIMPAN). SIMPAN mencatat 1 ronde untuk tim
   itu (tim lain 0). ORADO: tombol ×2 dan +50 ada di modul angka. Keyboard: angka, Backspace, Enter, Esc.
   Koreksi ronde (✎) tetap memakai kotak input (muncul hanya saat koreksi).
3. **"putaran" → "ronde"** di penghitung skor, denda, ringkasan, kartu partai dan riwayat. "Putaran grup" di
   pengaturan turnamen (arti lain) tidak diubah. Data tersimpan tidak berubah.

## Uji
- `t24-kartu-balak.js` 27/27; `t23-orado-t12.js` 43/43 (dengan `shim-input.js`).
- Regresi (dengan `NODE_OPTIONS="--require …/shim-input.js"`, yang menampilkan lagi kotak input untuk uji lama):
  sama dengan 2.43.0, kecuali langkah yang mengetes centang Balak ON/OFF/OTOMATIS (t16, t21, t22), yang sengaja dihapus.
