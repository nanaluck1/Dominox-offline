# T41 — Babak gugur 1 set dengan Aturan ORADO (2.65.1)

Patch: `python3 dev/t41/apply_t41.py index-t40-duaset.html index-t41-satuset.html`. Server tidak berubah.

- Pilihan "1 set / 1 partai" bisa dipakai saat Aturan ORADO aktif. Saat aturan baru dinyalakan, pilihan awalnya tetap Best of 3 (Psl 11).
- Penghitung KO 1 set: selesai saat ada pemenang set (101, penalti, 7 balak). Belum 101 = tidak bisa disimpan. Apollo tidak berpengaruh.
- Final Best of 5 tetap memakai kartu 5 set.

Uji: `t57-satuset.js`.
