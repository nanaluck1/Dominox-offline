# T21 — Layar publik: bagan > 32 tim sebagai pohon (bracket)

Dibuat dari `index.html` (2.52.0): `python3 dev/t21/apply_t21.py index.html index-t21-bagan128.html`

- Bagan di atas 32 tim (64, 128, …) tidak lagi tampil sebagai daftar per babak di layar TV, tetapi sebagai gambar pohon:
  - **Bagan · Bagian n/N**: tiap bagian 16 tim (8 partai babak pertama), dua sisi, dari babak pertama sampai Babak 16 Besar;
    kotak atas menunjukkan pasangan yang **▶ KE PEREMPAT FINAL**.
  - **Bagan · 16 Besar – Final**: 16 besar, perempat final, semifinal, final, juara, perebutan juara 3.
  - 128 tim = 8 bagian + 1 = 9 halaman (sebelumnya 18 halaman daftar).
- Tanda LIVE dan skor berjalan (T20) tetap tampil di semua gambar.
- Bagan ≤ 32 tim dan gambar bagan untuk dibagikan tidak berubah.

Uji: `t34-bagan128.js` (5/5), `../t20/t32-live.js` (25/25).
Layar: `layar-bagian.png`, `layar-16besar-final.png`.
