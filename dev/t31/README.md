# T31 — Paket A: login Google pintu utama, tanpa PIN, teks & status online

Patch: `python3 dev/t31/apply_t31.py index-t30-akun.html index-t31-online.html`. Server tidak berubah (Worker T30).

- **PIN admin dan operator ber-PIN per HP dihapus.** Data lama (`dxo_pin`, `dxo_ops`) dibuang saat aplikasi dibuka. Peran hanya dari Tim Panitia;
  tersimpan di HP sehingga tetap berlaku tanpa sinyal.
- **Pembuat turnamen otomatis Super Admin.** Ruang online hanya bisa dibuat setelah login; kode gabung saja tidak cukup untuk melihat/mengubah data.
  Tombol menonaktifkan Tim Panitia dihapus.
- **Status di judul**: TERSINKRON / MENGIRIM… / TANPA SINYAL / BELUM LOGIN / PERLU LOGIN / TIDAK TERDAFTAR / GAGAL SINKRON / BELUM ONLINE, plus kartu
  penjelasan dengan tombol tindakan di Beranda. Turnamen selesai bisa diunggah manual. Unggah tidak lagi terhalang diam-diam oleh kunci layar.
- **Data & backup**: satu kartu sinkron, satu kartu undangan (kode + QR); backup file, kirim/terima file, Google Drive, dan salinan pengaman
  masuk lipatan "Cadangan manual". Kirim/terima file zona hanya tampil bila turnamen belum online.
- Teks "offline / tanpa server / tanpa login" diperbarui, nama menjadi DominoX, tautan Kebijakan Privasi di Tentang.
  Penanda file (`app:'dominox-offline'`), kunci penyimpanan, dan nama folder Google Drive tidak diubah agar data lama tetap terbaca.

Uji: `t46-online.js`, `t47-peran.js`. Uji lama dengan server tiruan: `node -r ./dev/t31/sesi-tiruan.js …`. `dev/p3/t6.js` (operator ber-PIN) tidak berlaku lagi, diganti t47.
t41/t43 memakai email tetap: jalankan dengan database lokal baru.
