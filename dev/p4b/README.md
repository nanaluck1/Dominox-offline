# Patch P4b — Konflik skor

- Hasil patch: `index-p4b-konflik.html`, dibuat dari `index.html` versi 2.35.0:
  `python3 dev/p4b/apply_p4b.py index.html index-p4b-konflik.html`
- Bug di 2.35.0 (dibuktikan `t9-konflik.js` tanpa FIX):
  1. Dua HP mengisi skor berbeda untuk partai yang sama → setelah sinkron nilainya TERTUKAR dan kedua HP berbeda permanen, tanpa peringatan.
  2. Dua HP mengisi partai KO berbeda bersamaan → masing-masing kehilangan skornya sendiri.
- Perbaikan: kiriman sinkron membawa basis hasil per partai (`mb`, `kb`); penerima hanya menerapkan hasil yang diubah pengirim.
  Bila kedua HP mengubah hasil partai yang sama dengan nilai berbeda → konflik (keduanya disimpan, pengguna memilih).
  Bagan KO digabung per partai, bukan ditimpa utuh. Terima file: skor berbeda juga menjadi konflik.
- Catatan konflik per HP: `localStorage dxo_konf`. Basis: `r|<id>` di `dxo_sig_<room>`. Format data turnamen tidak berubah.
- Uji: `FIX=1 t9-konflik.js` (7), `t10-konflik2.js` (8) + semua uji sebelumnya: 147 lulus.
