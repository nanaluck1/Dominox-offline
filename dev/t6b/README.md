# Patch T6b — Revisi Match Timer + Denda / Pelanggaran

- Hasil patch: `index-t6b-denda.html`, dibuat dari hasil T6 (`index-t6-skor.html`, yang tidak diubah):
  `python3 dev/t6b/apply_t6b.py index-t6-skor.html index-t6b-denda.html`
  Script membaca `dev/t6/skor.js`, merevisi bagian timer/ringkasan, lalu menambah `denda.js` + `denda.css`.
- `index.html` dan `sw.js` produksi TIDAK diubah. Belum diaktifkan, belum di-deploy.

## Timer (revisi)
- Dibuka: 00:30 diam. Ketuk angka → berjalan. Ketukan saat berjalan/habis diabaikan. ≤10 detik merah,
  0 = berhenti di 00:00 + WAKTU HABIS berkedip. Satu-satunya tombol: RESET (kembali ke durasi pilihan, diam).
- Durasi 15 / 30 detik (bawaan 30). Pilihan lama 10/20 dari T6 kembali ke 30. Tetap berbasis tenggat (`performance.now()`).
- Menutup/membuka penghitung selalu mengembalikan timer ke keadaan diam.

## Denda / Pelanggaran
- Data: daftar pelanggaran yang sudah ada `t.viol`, jenis baru `sanksi:'denda'`:
  `{id, pid, mid, side, vt, kind, cat, scope, pts, n, tot, pl, plN, note, at, ed?}` — `pts`/`tot`/`kind` = snapshot.
- Pengaturan per turnamen `t.dendaCfg = {mode:'stat'|'kurang', types:[{id,name,pts,cat,scope:'ind'|'tim',on}]}`.
  Tidak ada `dendaCfg` = daftar bawaan (10 jenis) dan mode statistik. Hanya admin yang bisa mengubah.
- Mode `kurang`: dikurangkan saat KONFIRMASI SIMPAN di Penghitung: `sa = max(0, skor asli Merah − denda Merah)`,
  skor asli & denda yang diterapkan disimpan di `m.rd.raw` / `m.rd.dn`. Selalu dihitung dari skor asli → tidak dobel.
  Denda yang berubah setelah hasil disimpan TIDAK mengubah skor diam-diam; kartu partai memberi peringatan.
- Riwayat aktivitas: perubahan yang hanya menyangkut catatan denda tercatat sebagai jenis `denda`
  ("Denda pelanggaran"). Jenis ini diizinkan untuk Operator Skor dan Wasit (sanksi lain/DQ tetap admin).

## Uji
- `t17-denda.js`: 66 uji (timer jam palsu + lag, denda Merah/Biru, koreksi/hapus, admin, snapshot,
  mode statistik/kurang, tidak dobel, offline, buka ulang, operator).
- `t6/t16-skor.js` dengan `F=index-t6b-denda.html`: semua uji non-timer lulus (bagian timer lama diganti t17).
- Uji lama (P1a–T5a) dengan `F=index-t6b-denda.html`: sama dengan baseline.
