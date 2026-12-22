# Patch T10 — Balak Berjalan = balak pembuka tiap putaran

Basis: `index.html` versi 2.41.0. Hasil: `index-t10-balak.html`.

```
python3 dev/t10/apply_t10.py index.html index-t10-balak.html
```

## Aturan (dari penjelasan penyelenggara)
Putaran 1 dimulai dari **balak 0**, putaran 2 **balak 1**, dan seterusnya sampai **balak 6**; putaran 8 kembali
ke **balak 0** (0,1,2,3,4,5,6,0,1,…). Angka balak adalah balak pembuka putaran, **bukan jumlah**, dan tetap
statistik saja (tidak mengubah skor).

## Perubahan
- **OTOMATIS**: putaran ke-n tercatat balak (n−1) mod 7. Bila putaran dihapus, urutan dihitung ulang;
  koreksi skor tidak mengubah balak; input denda/pelanggaran tidak memajukan balak.
- **Manual** (OTOMATIS tidak dicentang): isian balak otomatis terisi balak berikut; tombol −/+ berputar 0–6;
  angka di luar 0–6 ditolak. Putaran berikutnya melanjutkan dari balak yang dipilih.
- Menyalakan OTOMATIS menomori ulang semua putaran dari balak 0.
- Tampilan: "Total balak" diganti **"Balak berikut"** (penghitung) dan **"Balak terakhir"** (ringkasan, kartu
  partai); tabel putaran menampilkan balak tiap putaran tanpa baris total.
- Format data tetap: `rd.r=[[merah,biru,balak],…]`, `rd.bk`, `rd.ba`.

## Catatan data lama
Hasil yang disimpan versi 2.39–2.41 dengan Balak ON berisi angka menurut arti lama (jumlah / +1). Bila hasil
dengan OTOMATIS dibuka ulang untuk koreksi, balaknya dinomori ulang menurut aturan baru.

## Uji
`t22-balak.js` 19/19.
