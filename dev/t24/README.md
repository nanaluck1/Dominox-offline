# T24 — Layar publik: teks berjalan, pop-up "Hasil Baru", perayaan juara

Dibuat dari `index.html` (2.53.0): `python3 dev/t24/apply_t24.py index.html index-t24-animasi.html`

1. **Teks berjalan** (pita hitam "● INFO" di paling bawah layar TV), digerakkan JS sehingga tidak melompat saat layar berganti atau skor berubah. Isinya:
   - partai LIVE: meja, nama, skor berjalan (dan set untuk ORADO);
   - 6 hasil terakhir: babak, pemenang, lawan, skor (skor tiap set + MENANG POIN untuk KO 2 set);
   - pengumuman panitia (menggantikan pita pengumuman lama; halaman Pengumuman tetap ada).
   Pita tidak tampil bila tidak ada isinya, dan tidak tampil saat undian berlangsung.
2. **Pop-up HASIL BARU** di kanan atas, 6 detik, meluncur masuk/keluar, antre bila beberapa partai selesai bersamaan.
   Hanya untuk hasil yang masuk saat layar TV terbuka (hasil lama tidak dimunculkan ulang).
3. **Perayaan juara**: saat final selesai, layar penuh 15 detik — piala, JUARA 1 + klub, juara 2 & 3, nama turnamen, konfeti berjatuhan — lalu kembali ke rotasi.
   Tidak diulang bila layar TV dibuka ulang setelah juara sudah ada.

Data turnamen tidak berubah (fitur hanya tampilan).

Uji: `t36-animasi.js` 16/16. Regresi pada file ini: t35 7/7, t34 5/5, t32 25/25, t33 11/11, t31 16/16.
Layar: `layar-teks-berjalan.png`, `layar-bagan-teks-berjalan.png`, `layar-popup-hasil-baru.png`, `layar-perayaan-juara.png`.
