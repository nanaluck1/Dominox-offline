# Patch P3 — Manajemen Operator

- Hasil patch: `index-p3-operator.html`, dibuat dari `index.html` versi 2.33.0:
  `python3 dev/p3/apply_p3.py index.html index-p3-operator.html`
- Operator disimpan PER HP (`localStorage dxo_ops`), tidak ikut backup/file kiriman/sinkron.
  PIN: PBKDF2-SHA256 60.000 iterasi + garam acak. PIN admin utama (`dxo_pin`) tetap berlaku.
- Peran: Operator Skor, Operator Peserta, Wasit (+ Admin utama, + Publik = mode lihat).
- Izin diperiksa di `save()` per item data (memakai potret Audit Log), plus pada aksi tombol DX.
- Uji: `t6.js` (33 uji) + semua uji sebelumnya dengan `F=index-p3-operator.html`. 108 uji lulus.
