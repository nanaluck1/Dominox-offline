# T40 — Format KO "2 set" bersama Aturan ORADO (2.65.0)

Patch: `python3 dev/t40/apply_t40.py index-t39-rev2.html index-t40-duaset.html`. `k.html` juga berubah; server tidak berubah.

- Bug: dengan Aturan ORADO aktif, menyimpan Pengaturan selalu mengubah "2 set" menjadi Best of 3, dan penghitung hanya mengenal Best of 3/5.
- Mode 2 set: selesai setelah 2 set. 2–0 menang; 1–1 ditentukan jumlah poin; bila sama persis baru ada set penentu. Apollo tetap 2 set.
- Kartu input: set 3 tersembunyi sampai diperlukan.
- "1 partai" tidak bisa dipilih saat Aturan ORADO aktif (dulu diam-diam diganti Best of 3).
- Catatan: Psl 11 mengatur Best of 3; 2 set adalah pilihan panitia.

Uji: `t56-duaset.js`.
