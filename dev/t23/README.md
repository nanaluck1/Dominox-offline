# T23 — Layar publik: tanpa logo DominoX & jam, "Layar n dari N" di bawah, logo penyelenggara + sponsor di atas

Dibuat dari `index-t22-bagan-rapat.html`: `python3 dev/t23/apply_t23.py index-t22-bagan-rapat.html index-t23-layar.html`

- Kaki layar: logo DominoX, logo sponsor, dan titik-titik halaman dihapus; tinggal garis waktu tipis + tulisan **Layar n dari N** di kanan bawah.
- Kepala layar: logo penyelenggara (logo Tema turnamen, bila ada) di kiri nama turnamen, logo sponsor di kanan. Jam dihapus.
- Label LIVE dipindah ke pojok kiri atas kotak (tidak menutupi angka skor).
- Gambar bagan di layar TV: tanpa logo DominoX dan sponsor di dalam gambar, ruang bawah dipangkas,
  huruf nama tim 22 → 27 px (kotak lebih tinggi, lebar tetap) sehingga ruang yang kosong terpakai.
  Gambar bagan untuk dibagikan tidak berubah.

Uji: `t35-layar.js` 7/7, `../t21/t34-bagan128.js` 5/5, `../t20/t32-live.js` 25/25.
Layar: `layar-dengan-logo.png`, `layar-tanpa-logo.png`.
Contoh 32 tim dengan klub: `contoh-32-klub-berjalan.png`, `contoh-32-klub-selesai.png` (dibuat oleh `buat-contoh.js`).
