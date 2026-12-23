# T43 — Panggilan meja lebih keras (2.66.1)

Patch: `python3 dev/t43/apply_t43.py index-t42-penentu.html index-t43-lantang.html`. Server tidak berubah.

- Bunyi pembuka (ding-dong, bel, pip) diperkeras dan diberi nada atas supaya jelas di speaker HP. Puncak tetap di bawah 1 agar tidak pecah. Dipakai juga oleh peringatan 10 detik di Match Timer.
- Gaya baru "Lantang" (lebih lambat, nada lebih tinggi).
- Ucapan memakai suara bawaan perangkat lewat Web Speech; volumenya sudah maksimum (1) dan tidak bisa diperkuat aplikasi. Petunjuk ditambahkan di kartu Suara pemanggil.

Uji: `t59-lantang.js` (mengukur RMS dan puncak dibanding T42).

Halaman publik (`k.html`): setiap partai di Jadwal, LIVE & Hasil, dan Bagan diberi tanda MERAH (tim pertama) dan BIRU (tim kedua). Uji: `t60-warna.js`.
