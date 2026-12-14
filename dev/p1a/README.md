# Patch P1a — Inti Audit Log

- Hasil patch: `index-p1a-auditcore.html` (di root). `index.html` produksi tidak diubah.
- `audit.js`: modul Audit Log yang disisipkan.
- `apply_p1a.py`: membuat file patch dari `index.html` baseline (commit 238b7fb):
  `python3 dev/p1a/apply_p1a.py index.html index-p1a-auditcore.html`
- `t1.js`, `t2.js`, `t3.js`: uji Playwright (42 uji, semua lulus di Chrome headless, 14 Des 2026).
  Belum diuji: sinkron Supabase, Google Drive, HP nyata.

Catatan: service worker (`sw.js`) selalu menyajikan `index.html` yang tersimpan, jadi file patch
tidak akan tampil di situs yang sama bila SW sudah terpasang. Uji di lokasi terpisah.
