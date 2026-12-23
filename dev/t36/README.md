# T36 — Status tampil yang pasti, dan lebih hemat kuota (2.62.0)

Patch: `python3 dev/t36/apply_t36.py index-t35-linklama.html index-t36-hemat.html`. **Server berubah** (`pubs.lat`): pasang Worker dulu, baru aplikasi. `k.html` juga berubah.

- Bug: HP lain yang masih menyimpan status lama bisa menyembunyikan lagi turnamen yang baru ditampilkan (atau membuka lagi halaman yang ditutup),
  karena setiap pembaruan skor ikut mengirim status itu. Sekarang status hanya berubah lewat tombol (`p_act`); HP lain mengikuti jawaban server (`lat`).
- Pilihan disimpan di HP sebelum dikirim, jadi tidak hilang kalau aplikasi langsung ditutup.
- Turnamen tanpa peserta disaring di server.
- Hemat: panitia 6 dtk saat ramai, 15 dtk setelah 3 menit sepi, 30 dtk saat layar mati. Halaman peserta 15 dtk saat LIVE, 1 menit saat sepi,
  berhenti saat layar mati, dan server menjawab singkat kalau belum ada yang berubah.

Uji: `t53-tampil.js` (wrangler dev lokal).
