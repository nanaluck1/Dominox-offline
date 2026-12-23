# T33 — Hapus untuk semua HP, wewenang diperiksa server, link publik dari HP admin mana pun (2.60.0)

Patch: `python3 dev/t33/apply_t33.py index-t32-sinkron.html index-t33-bersama.html`. **Server berubah**: pasang Worker dulu, baru aplikasi.
Aplikasi versi lama tetap jalan dengan Worker baru.

- **Hapus**: Super Admin memilih "semua HP" atau "HP ini saja"; akun lain hanya HP sendiri. Server menandai `rooms.deleted` dan menjawab 410;
  HP lain membuat salinan pengaman lalu mengeluarkan turnamen itu. Pulihkan 30 hari (Data & backup → Tempat sampah), sesudahnya cron harian
  menghapus isi, tim, pengajuan, dan link publik. Kode ruang disimpan kosong supaya HP lama tidak menghidupkannya lagi.
- **Wewenang** (`limitTo` di worker.js): aturan sama dengan `OP_ALLOW` di aplikasi, dibandingkan dengan isi server. Bagian yang dilarang dibuang atau
  dibuat netral. Aplikasi mengirim `p_v:2` dan menerima `{id,cut}`; bila `cut` berisi, HP dikembalikan ke isi server setelah membuat salinan pengaman.
  Admin Zona: hanya partai, peserta, dan bagan zonanya, tanpa pengaturan utama. Super Admin/Admin tidak dibatasi.
- **Link publik**: tertaut ke ruang (`pubs.room`), boleh diperbarui atau dihentikan Super Admin/Admin dari HP mana pun. HP pembuat didahulukan,
  HP lain menyusul ±20 detik; data yang lebih lama (`p_event`) tidak menimpa. Link lama tertaut saat HP pembuatnya memperbaruinya sekali.

Uji: `t49-server.js`, `t50-bersama.js` (wrangler dev lokal).
