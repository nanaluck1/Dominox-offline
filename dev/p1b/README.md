# Patch P1b — Halaman Audit Log

- Hasil patch: `index-p1b-auditpage.html`, dibuat dari `index.html` versi 2.31.0 (P1a):
  `python3 dev/p1b/apply_p1b.py index.html index-p1b-auditpage.html`
- Halaman baru "Riwayat Aktivitas": Lainnya → Data & backup → Riwayat aktivitas.
  Pencarian, filter tanggal/pengguna/jenis/turnamen/sumber, detail sebelum-sesudah,
  periksa keutuhan, ekspor CSV/JSON. Terkunci bila PIN admin terpasang dan belum dibuka.
- Uji: `t4.js` (halaman) + uji P1a dijalankan ulang dengan `F=index-p1b-auditpage.html`. 56 uji lulus.
