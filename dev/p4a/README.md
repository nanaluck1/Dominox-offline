# Patch P4a — Undo aman untuk sinkron

- Hasil patch: `index-p4a-undoaman.html`, dibuat dari `index.html` versi 2.34.0:
  `python3 dev/p4a/apply_p4a.py index.html index-p4a-undoaman.html`
- Bug di 2.34.0 (dibuktikan `t7-undo-sync.js` dengan server Supabase tiruan `fakesync.js`):
  Undo di HP A mengembalikan salinan seluruh data, termasuk skor yang masuk dari HP B, lalu sinkron
  menyebarkan nilai lama itu ke HP B.
- Perbaikan: setiap langkah Undo menyimpan item yang berubah saja (sebelum/sesudah). Undo hanya
  mengembalikan item yang nilainya masih sama dengan sesudah aksi; item yang sudah diubah lagi dilewati
  dan dilaporkan. Batas tetap 30 langkah.
- Uji: `t8-undo.js` (23 uji) + `t7-undo-sync.js` + semua uji sebelumnya: 132 lulus.
