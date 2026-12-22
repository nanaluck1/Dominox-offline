# Patch T9 — Timer RESET langsung jalan, suara 10 detik, input satu tim, Balak OTOMATIS

Basis: `index.html` versi 2.40.0. Hasil: `index-t9-timer.html`. `index.html`/`sw.js` tidak diubah.

```
python3 dev/t9/apply_t9.py index.html index-t9-timer.html
```

## Perubahan
1. **RESET** — kembali ke durasi penuh lalu **langsung berjalan** (juga saat WAKTU HABIS).
   Membuka halaman input dan mengganti durasi tetap membuat timer diam (ketuk angka untuk mulai).
2. **Suara peringatan 10 detik** — saat sisa 00:10 berbunyi sekali bunyi pembuka **pemanggilan meja**
   (pilihan di Lainnya → Suara pemanggil: Ding-dong / Bel 3 nada / Pip-pip; bila "Tanpa", dipakai Ding-dong)
   + getar singkat. Mengikuti saklar 🔔 Suara timer (bawaan OFF). Bunyi saat 00:00 tetap seperti sebelumnya.
3. **Input skor cukup satu tim** — kotak yang kosong dihitung 0; bila keduanya kosong ditolak
   ("Isi skor putaran minimal satu tim"). Angka tidak sah tetap ditolak.
4. **Balak Berjalan OTOMATIS** — saat BALAK BERJALAN ON muncul pilihan *OTOMATIS (+1 balak tiap input skor)*.
   Setiap putaran skor yang dimasukkan otomatis tercatat 1 balak; input denda/pelanggaran tidak dihitung;
   koreksi putaran tidak menambah balak. Pilihan tersimpan di perangkat dan pada hasil (`rd.ba=1`), jadi
   saat dibuka ulang untuk koreksi mode yang sama dimuat. Balak tetap statistik, tidak mengubah skor.

## Uji
- `t20-timer.js` 16/16 (RESET, peringatan 10 dtk, bunyi mengikuti pilihan pemanggil).
- `t21-input-balak.js` 17/17 (input satu tim, balak otomatis, denda tidak dihitung, simpan & buka ulang).
- `t17-denda-t9.js` 66/66: salinan t17 dengan harapan RESET baru.
- t16: sama dengan 2.40.0 bila langkah "A kosong, B=5 ditolak" diganti "keduanya kosong ditolak"
  (perubahan yang memang diminta).
