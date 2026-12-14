# Patch P2 — Live Tournament Center

- Hasil patch: `index-p2-livecenter.html`, dibuat dari `index.html` versi 2.32.0:
  `python3 dev/p2/apply_p2.py index.html index-p2-livecenter.html`
- Halaman baca-saja "Live Center" (Lainnya → Bagikan & cetak → Live Center). Semua angka dihitung dari
  data pertandingan yang ada (t.matches, resolveKO, occupied, queue); isi skor tetap lewat scoreDialog/saveScore.
- Uji: `t5.js` (19 uji halaman), `t5b.js` (panggil otomatis identik dengan baseline), plus uji P1a/P1b diulang
  dengan `F=index-p2-livecenter.html`. 75 uji lulus.
