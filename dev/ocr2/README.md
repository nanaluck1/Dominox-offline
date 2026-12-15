# Patch OCR2 — Baca skor: perbaikan OCR + kamera langsung

- Hasil patch: `index-ocr2-kamera.html`, dibuat dari `index.html` versi 2.37.0:
  `python3 dev/ocr2/apply_ocr.py index.html index-ocr2-kamera.html`
- Foto: 4 cara baca digabung (utuh 1600 px, separuh kiri & kanan 800 px, kontras lokal); angka 4+ digit dibuang
  kecuali jelas dua skor menempel; coretan dan angka dengan keyakinan rendah dibuang.
- Screenshot HGI: rasio layar 1,3–2,9 dan posisi skor dicari ±2,5 %.
- Kamera langsung (`ocrCam`): dua kotak (kiri = tim A, kanan = tim B), dibaca tiap ±0,5 detik, dipakai setelah 3 bacaan
  sama berturut-turut dengan keyakinan ≥ 60. Lampu kilat bila didukung. "Foto & baca penuh" memakai jalur foto.
- Uji akurasi `t13-ocr.js` memakai 18 gambar sintetis (`gen.py`, img/) dan Tesseract asli lewat `tstub.js`:
  versi lama 4/18 benar, versi baru 12/18 benar. `t14-kamera.js` memakai kamera palsu Chrome (file .y4m dari gen.py).
  Belum diuji dengan foto/screenshot HGI asli dan kamera HP nyata.
