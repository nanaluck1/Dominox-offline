# Patch T17 — timer 30 detik saja, +11 hanya saat waktu habis

Basis: `index.html` 2.48.0 → `index-t17-timer30.html` (`python3 dev/t17/apply_t17.py index.html index-t17-timer30.html`).
- Tombol durasi 15/30 detik dihapus; timer selalu 30 detik (pengaturan 15 detik lama di HP diabaikan).
- RESET selebar kotak timer.
- ORADO: tombol "+11 LEWAT 30 DTK · CATAT" hanya tampil saat WAKTU HABIS (di bawah banner), hilang lagi setelah RESET.
- Banner WAKTU HABIS berkedip lalu tetap terlihat (sebelumnya hilang setelah berkedip dan menyisakan ruang kosong).

Uji: `t29-timer30.js` 12/12; t23 43/43, t26 12/12, t28 15/15, t24 27/27, t19 19/19; t20 lulus sampai langkah
durasi 15 detik (sengaja dihapus). t23/t26 kini mengetuk +11 lewat JS karena tombolnya tersembunyi sebelum waktu habis.
