# T32 — Data yang diubah dari dua HP berakhir sama (2.59.1)

Patch: `python3 dev/t32/apply_t32.py index-t31-online.html index-t32-sinkron.html`. Server tidak berubah.

**Masalah (ada di 2.59.0 dan sebelumnya):** HP mengirim dulu, baru menarik. Bila HP A dan B sama-sama mengubah pengaturan turnamen sebelum
saling menerima, B menimpa datanya dengan kiriman lama A dan A dengan kiriman B. Isinya tertukar, tidak pernah sama lagi, sementara
keduanya menampilkan TERSINKRON. Hal serupa berlaku untuk peserta yang sama dan daftar tunggu.

**Perbaikan:** nomor event server menjadi urutan bersama. Kiriman yang lebih lama daripada kiriman HP ini sendiri tidak lagi menimpa.
Pengaturan dibandingkan per kolom (`tc` = kolom yang diubah), jadi dua kolom berbeda sama-sama dipakai; kolom yang sama memakai yang terakhir
masuk server. Peserta: yang terakhir dipakai, sedangkan kehadiran, pembayaran, DQ, dan pemain pengganti tetap digabung.
Kiriman HP versi lama (tanpa `tc`) tetap diterima.

Uji: `t48-dua-hp.js` (wrangler dev lokal; versi lama gagal pada uji ini).
