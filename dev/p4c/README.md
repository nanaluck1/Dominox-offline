# Patch P4c — Pemulihan aman

- Hasil patch: `index-p4c-pemulihan.html`, dibuat dari `index.html` versi 2.36.0:
  `python3 dev/p4c/apply_p4c.py index.html index-p4c-pemulihan.html`
- Validasi isi backup/file (`bkCheck`) sebelum restore dan terima file; file rusak ditolak tanpa mengubah data.
- Salinan pengaman otomatis (IndexedDB `dominox_safe`, 5 terakhir) sebelum restore, terima file, gabung sinkron,
  hapus turnamen, dan kembalikan salinan. Kartu "Salinan pengaman" di Lainnya → Data & backup: Kembalikan / Unduh.
- Setelah data lama dipulihkan, sinkron turnamen itu dimatikan di HP ini agar data lama tidak menimpa HP lain.
- Uji: `t11-pemulihan.js` (19) + semua uji sebelumnya: 166 lulus.
