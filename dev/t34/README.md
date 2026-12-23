# T34 — Daftar turnamen publik: peserta tidak perlu link atau kode (2.61.0)

Patch: `python3 dev/t34/apply_t34.py index-t33-bersama.html index-t34-daftar.html`. **Server berubah**: pasang Worker dulu, baru aplikasi.

- Pengunjung yang membuka aplikasi melihat daftar: Sedang berjalan, Akan datang, Sudah selesai. Diperbarui tiap 30 detik; daftar terakhir
  tersimpan untuk dibuka tanpa sinyal. Kode/link/QR tetap ada sebagai jalan pintas.
- Turnamen baru otomatis punya halaman publik (`t.pub.auto`, `t.pub.list`); bisa dimatikan di formulir. Baru dikirim setelah tersimpan online,
  dan baru masuk daftar setelah ada peserta. Turnamen yang dibuat sebelum versi ini tidak berubah: tersembunyi sampai panitia menampilkannya.
- Panitia: Lainnya → Bagikan & cetak → Link publik peserta (juga di Klasemen): sembunyikan dari daftar, tampilkan, atau tutup halaman.
- Server: `dxo_pub_list` (tanpa login) hanya memuat halaman yang tertaut ke turnamen ber-Super Admin, tidak ditutup, tidak dihapus; 20 per akun.

Uji: `t51-daftar.js` (wrangler dev lokal).
