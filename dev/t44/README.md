# T44 — Menghentikan suara pemanggil meja (2.67.0)

Patch: `python3 dev/t44/apply_t44.py index-t43-lantang.html index-t44-henti.html`. Server tidak berubah.

- Tombol "■ Hentikan suara" muncul selama panggilan berbunyi. Menghentikan bunyi pembuka, ucapan, dan pengulangannya. Hilang sendiri setelah selesai.
- Saklar "Umumkan otomatis saat memanggil meja" di Suara pemanggil, per perangkat. Bila mati, tombol Umumkan tetap berbunyi.

Uji: `t61-henti.js`.
