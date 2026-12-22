# T20 — Layar publik: LIVE + skor berjalan di bagan & fase grup

Dibuat dari `index.html` (2.51.0): `python3 dev/t20/apply_t20.py index.html index-t20-live.html`

- Penghitung skor menulis skor berjalan ke partai (`m.lv` = poin Merah/Biru, jumlah ronde; ORADO: poin set aktif,
  nomor set, set dimenangkan) setiap kali ronde/pelanggaran berubah. Ikut sinkron online ke HP/TV lain.
  Tidak masuk Riwayat aktivitas dan tidak masuk Undo. Dihapus saat hasil disimpan/dikosongkan atau semua ronde dihapus.
  Diabaikan bila lebih dari 6 jam tidak diperbarui.
- Partai dianggap LIVE bila skor berjalan ada **atau** partai dipanggil ke meja (fitur lama).
- Layar TV:
  - Bagan: kotak partai LIVE berbingkai merah, label **● LIVE** (ORADO: `· SET n (a–b)`), angka = poin berjalan berwarna merah.
    Gambar bagan untuk dibagikan (di luar layar TV) tidak berubah.
  - Slide baru **Partai Grup X · Ronde n** per grup: partai LIVE di atas dengan skor berjalan, lalu menunggu, lalu selesai.
  - Klasemen: pasangan yang sedang main diberi tanda LIVE.
  - Bagan besar (> 32): daftar per babak memakai LIVE + skor berjalan.
  - Slide **Sedang main** dihapus (sesuai permintaan).
- Sinkron: urutan gabung `mWhen` ikut waktu skor berjalan, agar pembaruan di bagan KO tidak terlewat.

Uji: `t32-live.js` (25/25), `t33-sinkron-live.js` (11/11; versi 2.51.0: 9/11 — skor berjalan KO tidak sampai).
Layar: `layar-bagan.png`, `layar-grup.png`.
