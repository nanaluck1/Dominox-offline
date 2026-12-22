# T22 — Layar publik: bagan memakai ruang layar maksimal

Dibuat dari `index-t21-bagan128.html`: `python3 dev/t22/apply_t22.py index-t21-bagan128.html index-t22-bagan-rapat.html`

Khusus gambar bagan di layar TV (gambar untuk dibagikan tidak berubah):
- margin kiri-kanan 40 → 14, jarak antar kolom babak 56 → 26, lebar kotak 300 → 264, jarak antar partai dirapatkan;
- kepala gambar dipadatkan (tanpa nama organisasi, judul lebih kecil);
- judul slide "BAGAN" disembunyikan (nama bagian sudah tertulis di gambar).

Ukuran nama tim di layar 1080p (hitungan): 16 tim 16 → 20 px, 32 tim 12,6 → 15,6 px (≈ +24%).
Layar: `layar-32-sebelum.png`, `layar-32-sesudah.png`.
Uji: `../t20/t32-live.js` 25/25, `../t21/t34-bagan128.js` 5/5.
