# Patch T6 — Tim Merah–Biru, Penghitung Skor, Balak Berjalan, Match Timer

- Hasil patch: `index-t6-skor.html`, dibuat dari `index.html` versi 2.38.0:
  `python3 dev/t6/apply_t6.py index.html index-t6-skor.html`
- `index.html` dan `sw.js` produksi TIDAK diubah. Belum diaktifkan, belum di-deploy.
- File: `skor.js` (modul), `skor.css` (gaya), `apply_t6.py` (penyisip), `t16-skor.js` (uji).

## Identitas tim
- Tim MERAH = sisi A partai (`m.a`, atau pasangan pertama di bagan KO). Tim BIRU = sisi B (`m.b`).
  Tidak ada data baru untuk identitas: warna diturunkan dari ID pasangan yang sudah ada, jadi tidak bisa tertukar.
- Tampil di kartu partai (jadwal, Bagan KO, dialog Isi skor), kartu meja yang sedang main, dan grid set KO.

## Penghitung skor (tombol "🧮 Penghitung skor · timer" di kartu partai)
- Skor per putaran Merah/Biru, total, selisih, jumlah putaran, koreksi & hapus putaran (dengan konfirmasi).
- Draf putaran disimpan per HP di `localStorage dxo_skor` setiap kali berubah (tahan refresh/tutup aplikasi).
  Draf tidak masuk data turnamen, Undo, Audit, sinkron, atau backup.
- Ringkasan → KONFIRMASI SIMPAN memanggil `saveScore()` yang sama dengan tombol Simpan biasa:
  `sa` = total Merah, `sb` = total Biru, `st:'done'`. Klasemen, audit, Undo, izin operator, sinkron tetap jalur lama.
- Tambahan data (opsional, kompatibel): `m.rd = {v,id,a,b,na,nb,bk,r:[[merah,biru(,balak)]...],at}`.
  Rincian hanya ditampilkan bila totalnya sama dengan skor resmi dan pasangannya sama. Simpan lewat jalur lain
  (kartu, WO, Kosongkan) menghapus `m.rd` supaya rincian lama tidak menyesatkan.
- Pemenang: aturan lama (grup: skor lebih besar menang, sama = seri; KO: tidak boleh seri).
- KO bersistem set (2 set / BO3): penghitung tidak ditampilkan; isi set tetap lewat kartu.

## Balak Berjalan
- ON/OFF per partai (pilihan terakhir diingat per HP). Jumlah balak per putaran, total, koreksi.
- Balak HANYA statistik. Tidak ada aturan konversi balak → skor di aplikasi, jadi tidak ditambahkan.

## Match Timer
- 10 / 15 / 20 / 30 detik (bawaan 30, tidak bisa lebih). MULAI / PAUSE / LANJUTKAN / RESET.
- Berbasis tenggat (`performance.now()`), bukan pengurangan per detik. ≤10 detik merah, 0 = WAKTU HABIS berkedip 6×.
- Suara + getar hanya jika operator menyalakan "Suara" (bawaan OFF, diingat per HP di `dxo_skor_pref`).

## Uji
- `t16-skor.js`: 66 uji (identitas, penghitung, balak, timer dengan jam palsu, lag, offline, draf, duplikasi, klasemen, KO, mode lihat).
- Uji lama dijalankan ulang dengan `F=index-t6-skor.html`; hasil sama dengan `index.html` baseline.
