# T29 — Login panitia & pengajuan akses (di atas T28)

Patch: `python3 dev/t29/apply_t29.py index-t28-google.html k.html index-t29-pengajuan.html k-t29-pengajuan.html`
(index-t28-google.html dibuat dengan `dev/t28/apply_t28.py index.html … <GOOGLE_CLIENT_ID>`).
Server: `server/cloudflare/worker.js` — tabel `reqs`, fungsi `dxo_req_info`, `dxo_req_send`, `dxo_req_cancel`, `dxo_req_list`, `dxo_req_decide`.

- Halaman depan: tulisan kecil **🔑 Login panitia ›** (menggantikan "Saya panitia / penyelenggara"). Halaman peserta (k.html): tautan kecil "Login panitia" → `./?login`.
- Pilihan login: **Masuk dengan Google** atau **Buat / kelola turnamen sendiri di HP ini** (tanpa akun, seperti dulu).
- Setelah masuk: kode turnamen → anggota terdaftar langsung gabung; belum terdaftar → **Ajukan akses** (nama, peran, catatan);
  turnamen tanpa Tim Panitia → langsung gabung dengan kode.
- Layar **Pengajuan terkirim** memeriksa tiap 15 detik; disetujui → otomatis masuk aplikasi panitia dengan perannya; ditolak → pemberitahuan.
  Status menunggu tetap tampil di halaman depan bila jendela ditutup.
- HP Super Admin: kartu **📥 Pengajuan (n)** di Tim Panitia (peran bisa diubah sebelum **Setujui**, atau **Tolak**), pemberitahuan pengajuan baru,
  jumlah pengajuan di tombol Kelola Tim Panitia. Semua tercatat di Riwayat Aktivitas.
- Pencegahan: hanya Super Admin yang bisa melihat/memutuskan; maks. 100 pengajuan menunggu per turnamen; setelah ditolak harus menunggu 10 menit.

Uji: `t42-server.js` 19/19, `t43-pengajuan.js` 15/15, T28 `t40-server.js` 27/27 & `t41-tim.js` 21/21.
Regresi index-t29-pengajuan.html: t39 6/6, t37 28/28 (uji disesuaikan: "Login panitia" membuka pilihan login), t33 11/11, t32 25/25, t36 16/16,
operator p3/t6 33/33, p4a 23/23, r1 40/40, r2 16/16, r3 47/47, r4 26/26, r5 9/9.
