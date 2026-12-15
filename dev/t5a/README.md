# Patch T5a — Komunitas (multi-organisasi), migrasi, pemisahan data

- Hasil patch: `index-t5a-komunitas.html`, dibuat dari `index.html` versi 2.37.0:
  `python3 dev/t5a/apply_t5a.py index.html index-t5a-komunitas.html`
- Bisa digabung dengan OCR2: `apply_ocr.py` lalu `apply_t5a.py` (diuji).
- Struktur baru (persetujuan pemilik 15 Des 2026): `db.orgs`, `db.orgCur`, `db.tourOrg` (peta turnamen → komunitas),
  `season.orgId`. Objek turnamen TIDAK diubah, sehingga sinkron dan file kiriman tetap sama.
- Migrasi otomatis: data lama masuk satu komunitas bawaan (nama dari penyelenggara terbanyak, atau "Komunitas Saya").
- Daftar turnamen (menu, pemilih, Lainnya) dan Rekap & Musim hanya untuk komunitas aktif. Backup tetap berisi semua.
- Uji: `t15-komunitas.js` (17) + semua uji sebelumnya: 193 lulus.
