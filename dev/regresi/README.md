# Uji regresi terkini

Pengganti uji lama yang sudah tidak sesuai dengan aplikasi (input lewat modul angka, balak otomatis,
timer hanya 30 detik, denda per tim tanpa pemain, catatan "Ronde n" otomatis, kata "ronde").
Jalankan dari folder ini dengan server statis di 127.0.0.1:8765: `F=index.html node r1-penghitung.js`

| Berkas | Menggantikan | Isi |
|---|---|---|
| r1-penghitung.js | t6/t16-skor.js | penghitung, modul angka, koreksi ronde, hapus, draf, ringkasan, simpan, klasemen, KO, mode lihat, offline |
| r2-timer.js | t9/t20-timer.js | bunyi peringatan & habis timer 30 detik |
| r3-denda.js | t9/t17-denda-t9.js | denda per tim, pengaturan, mode kurang, hak operator, offline, lag timer |
| r4-kartu-balak.js | t12/t24-kartu-balak.js | kartu BALAK, modul angka, koreksi lewat modul angka |
| r5-timer-tim.js | t13/t25-timer-tim.js | timer ringkas, tombol tim pelanggaran |

Tidak dibuat ulang (sudah tercakup): t9/t21-input-balak.js & t10/t22-balak.js (centang balak sudah dihapus;
balak otomatis diuji di r1/r4), t15/t27-lainnya.js (kolom nama dihapus di T16 → t16/t28), t11/t23-orado.js (→ t12/t23-orado-t12.js).

Hasil pada `index-t19-koreksi.html`: r1 40/40, r2 16/16, r3 47/47, r4 26/26, r5 9/9.
