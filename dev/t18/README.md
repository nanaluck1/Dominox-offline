# Patch T18 — catatan pelanggaran/denda otomatis = ronde berjalan

Basis: `index.html` 2.49.0 → `index-t18-ronde.html` (`python3 dev/t18/apply_t18.py index.html index-t18-ronde.html`).
- Kolom "Catatan (opsional)" di form pelanggaran ORADO & denda biasa dihapus.
- Catatan diisi otomatis "Ronde n" (ronde yang sedang berjalan; ORADO dihitung per set) dan tampil di judul form,
  mis. "Catat pelanggaran · Set 1 · Ronde 3". Koreksi mempertahankan catatan lama.

Uji: `t30-catatan-ronde.js` 7/7; t23 44/44 (+ cek "Set 2 · Ronde 1" di KO); t26 12/12; t28 15/15; t29 12/12; t19 19/19.
