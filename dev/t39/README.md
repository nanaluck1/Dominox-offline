# T39 — Aturan ORADO Revisi II (2.64.0)

Patch: `python3 dev/t39/apply_t39.py index-t38-rapi.html index-t39-rev2.html`. Sumber: THE LAW OF DOMINO 101 Revisi II (19 September 2026). Server tidak berubah.

- Nilai pelanggaran dan penalti sudah cocok dengan Revisi II (Psl 10 dan 14), tidak berubah.
- Bug: 101 atau kekalahan set karena penalti di ronde 1 bisa dihitung Apollo. Psl 12d: Apollo tidak berlaku di ronde pertama.
- Bila lawan 0 tetapi bukan Apollo, layar menjelaskan alasannya; Apollo diberi pemberitahuan.
- Teks aturan memuat Apollo, poin ronde, beradu (Psl 12b), dan balak kosong mati 13 titik (Psl 8f).
- Keputusan penyelenggara yang tidak diatur tegas: 3 pelanggaran berat dihitung per set dan skor pemenang digenapkan 101; final Best of 5 lewat Pengaturan.
- Belum ada: kategori single (Psl 13).

Uji: `t55-rev2.js`. `t23` (t11, t12) dan `t25` (t13) sudah tidak cocok dengan tampilan sejak sebelum T38.
