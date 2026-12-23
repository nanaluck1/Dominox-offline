# T35 — Link publik lama dari HP lain (2.61.1)

Patch: `python3 dev/t35/apply_t35.py index-t34-daftar.html index-t35-linklama.html`. Server tidak berubah.

Link yang dibuat sebelum 2.60 belum tertaut ke turnamen, jadi HP admin selain pembuatnya ditolak server (403). Di 2.61.0 penolakan itu
menghentikan pembaruan turnamen lain di HP yang sama, dan tombol "Tampilkan di daftar" mengaku berhasil padahal ditolak.
Sekarang satu link gagal tidak menghambat yang lain, dan "Tampilkan di daftar" mengganti link lama itu dengan link baru (link/QR lama tidak diperbarui lagi).

Uji: `t52-linklama.js` (wrangler dev lokal).
