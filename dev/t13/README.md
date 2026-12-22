# Patch T13 — Match Timer ringkas, pelanggaran/denda per tim

Basis: `index.html` 2.44.0 → `index-t13-timer.html` (`python3 dev/t13/apply_t13.py index.html index-t13-timer.html`).
1. Kotak Match Timer: angka 64px, "WAKTU HABIS" lebih kecil, tombol 15 detik · 30 detik · RESET satu baris (tinggi 40px),
   tombol ORADO "+11 LEWAT 30 DTK" satu baris di bawahnya, sejajar.
2. Form catat pelanggaran (ORADO) dan denda biasa: dropdown "Pemain yang melanggar" dihapus; cukup pilih tombol
   Tim Merah / Tim Biru. Catatan baru tersimpan tanpa pemain (`pl:''`); catatan lama tidak diubah.

Uji: `t25-timer-tim.js` 10/10; t23 ORADO 43/43; t24 27/27; t20 16/16; t17 sama dengan 2.44.0 kecuali langkah 9
(mengharapkan nama pemain — sengaja dihapus).
