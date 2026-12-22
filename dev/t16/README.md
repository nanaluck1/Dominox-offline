# Patch T16 — form pelanggaran: label "Tim yang melanggar", "Pelanggaran lainnya" tanpa isian nama

Basis: `index.html` 2.47.0 → `index-t16-tim.html` (`python3 dev/t16/apply_t16.py index.html index-t16-tim.html`).
- Label **Tim yang melanggar** di atas tombol Tim Merah / Tim Biru (form pelanggaran ORADO & denda biasa).
- "Pelanggaran lainnya": isian nama dihapus; cukup pilih tim, isi poin untuk lawan, centang berat. Catatan baru bernama
  "Pelanggaran lainnya"; koreksi catatan lama (T15) mempertahankan nama lamanya. Keterangan bisa ditulis di Catatan.

Uji: `t28-lainnya-tim.js` 15/15; t23 43/43; t26 12/12; t25 10/10; t19 19/19.
