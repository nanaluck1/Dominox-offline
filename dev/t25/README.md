# T25 — Tampilan publik / peserta

Dibuat dari `index.html` (2.54.0): `python3 dev/t25/apply_t25.py index.html index-t25-publik.html`.
Halaman peserta baru: `k-t25-peserta.html` (menggantikan `k.html` saat deploy).

## Halaman pengunjung (index.html)
- HP yang membuka alamat web aplikasi tanpa pernah dipakai panitia (tanpa turnamen, tanpa PIN admin, tanpa operator)
  langsung melihat **Lihat Turnamen**: masukkan kode / tempel link dari panitia, daftar **Terakhir dilihat**,
  petunjuk scan QR dengan kamera HP, dan tombol **Saya panitia / penyelenggara** (sekali pilih, HP itu jadi HP panitia).
- `index.html?c=KODE` langsung dialihkan ke halaman peserta.
- Tidak berlaku untuk file yang dibuka langsung dari HP (`file://`) dan server lokal (uji memakai penanda `dxo_vis_uji`).

## Link publik peserta (k.html?c=KODE)
- Data link v2 (dikirim otomatis tiap 12 detik bila berubah, lewat `dxo_pub_set` yang sudah ada — tidak ada database baru):
  semua partai (LIVE / hasil / jadwal, meja, skor tiap set, MENANG POIN) dan bagan per babak.
- Tab **LIVE & Hasil** · **Jadwal** · **Klasemen** · **Bagan**, cari nama/klub di semua tab, memperbarui sendiri tiap 12 detik.
- **Nomor meja**: lencana MEJA n pada partai LIVE dan partai yang sudah dipanggil ("Silakan menuju Meja n");
  di Jadwal partai yang dipanggil tampil paling atas; lainnya "Menunggu meja". Layar TV juga menampilkan meja untuk partai yang dipanggil.
- Link kini bisa dibuat untuk **semua format** (sebelumnya disembunyikan untuk gugur langsung); kartu ada di Klasemen dan Bagan KO.
- Link lama (data v1, hanya klasemen) tetap tampil seperti dulu.

## Perbaikan
- Pemenang KO yang ditentukan agregat / set penentu (skor set 1–1) kini dikenali di pop-up "Hasil Baru" layar TV dan halaman peserta.

Uji: `t37-publik.js` 28/28 (Supabase ditiru). Regresi: t36 16/16, t35 7/7, t34 5/5, t32 25/25, t33 11/11, t31 16/16,
r2–r5 lulus, r1 39/40 (permintaan `tesseract.js` sudah ada sejak versi sebelumnya; tidak terkait T25).
Layar: `layar-pengunjung.png`, `layar-pengunjung-riwayat.png`, `layar-live.png`, `layar-jadwal.png`, `layar-bagan.png`.
