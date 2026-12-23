# T30 — Sinkron otomatis lewat akun Google (Tahap 1 online)

Patch: `python3 dev/t30/apply_t30.py index-t29-pengajuan.html index-t30-akun.html`. Server: `server/cloudflare/worker.js`.
**Urutan pasang: Worker dulu, baru aplikasi.** Worker baru tetap melayani aplikasi versi lama.

## Aplikasi
- Setelah masuk Google: turnamen yang belum selesai diunggah otomatis; turnamen milik akun atau tempat akun terdaftar di
  Tim Panitia diambil otomatis (saat login, saat aplikasi dibuka, saat sinyal kembali, dan tiap 5 menit).
- Data tetap di HP. Turnamen yang dihapus dari satu HP tidak muncul lagi sendiri di HP itu, tetapi bisa diambil lagi (tombol *Ambil*).
- Kartu "Sinkron online · akun Google" di Lainnya → Data & backup: status, ambil, matikan/nyalakan otomatis.
- Turnamen yang tidak sedang dibuka diperiksa tiap 1 menit (sudah selesai: 10 menit), bukan tiap 6 detik.
- Satu turnamen yang ditolak server tidak lagi menghentikan sinkron turnamen lain.

## Perbaikan
- Salinan lengkap dikirim sesudah menarik perubahan HP lain (dulu sebelum, sehingga HP baru bisa kehilangan perubahan).
- Salinan boleh dikirim HP mana pun milik akun pemilik / Admin Tim Panitia; salinan lama tidak menimpa yang baru.
- Pembersihan harian hanya menghapus perubahan > 60 hari yang sudah termuat di salinan lengkap.

## Server
Kolom `rooms.acct` (akun pemilik; tidak mengunci akses, berbeda dari `owner`), fungsi `dxo_my_rooms`, `dxo_room_link`.

## Belum termasuk
Komunitas, Rekap Musim, riwayat, draf ronde, penghapusan ke semua HP; pemeriksaan hak tiap peran di server; koneksi real-time.

## Uji
`t44-server.js` 15/15, `t45-akun.js` 16/16. Memakai `wrangler dev --var TEST_GOOGLE:1` (database lokal bersih) dan halaman dengan `API_URL` lokal.
