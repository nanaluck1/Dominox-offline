# Patch T8 — Sinkron pelanggaran & denda per catatan

Basis: `index.html` versi 2.39.0 (gabungan T6 + T6b + T7).
Hasil: `index-t8-sinkrondenda.html`. `index.html` dan `sw.js` **tidak diubah**; belum di-deploy.

```
python3 dev/t8/apply_t8.py index.html index-t8-sinkrondenda.html
```

## Masalah di 2.39.0
Daftar pelanggaran (`t.viol`, termasuk denda) ikut sinkron online sebagai satu paket di data pengaturan
turnamen. Bila dua HP mencatat denda sebelum sempat saling sinkron, daftar salah satu HP menimpa yang lain:
pada uji, HP A kehilangan catatan HP B dan sebaliknya. Pada *Terima file*, daftar digabung hanya dengan
menambah id baru, sehingga koreksi tidak terbawa dan catatan yang sudah dihapus bisa muncul lagi.

## Perbaikan
- **Gabung per catatan** (`vmMerge`): catatan dari kedua HP disatukan menurut `id`; bila catatan yang sama
  diubah di dua HP, yang waktu ubahnya (`ed`, atau `at`) paling baru dipakai.
- **Penanda hapus** `t.violDel = {id: {at, s:sanksi}}`: dibuat saat catatan dihapus (tombol Hapus denda dan
  hapus pelanggaran lama). Penanda ikut sinkron sehingga hapus juga terkirim dan catatan tidak hidup lagi.
- Diterapkan di **sinkron online** (`syApply`, bagian data `T`) dan **Terima file / gabung** (`mergeTour`).
  Data pengaturan lain di bagian `T` tetap diperlakukan persis seperti sebelumnya.
- Bila hasil gabungan berbeda dari kiriman HP lain, HP mengirim ulang daftar gabungan sekali; setelah sama
  tidak ada kiriman berulang.
- Riwayat & izin: perubahan penanda hapus denda tercatat sebagai jenis *Denda* (operator skor/wasit boleh,
  sama seperti mencatat denda); penanda hapus pelanggaran lain tercatat sebagai *Pelanggaran*.

## Kompatibilitas
- Format catatan `t.viol` tidak berubah. HP 2.39.0 tetap bisa membaca dan meneruskan `violDel` (dianggap data
  pengaturan biasa), tetapi HP versi lama masih bisa menimpa daftar seperti sebelumnya. Perbarui semua HP.
- Tidak ada perubahan pada skor, klasemen, format turnamen, atau data lama.

## Uji
`dev/t8/t19-sinkrondenda.js` (server sinkron tiruan `fakesync.js`, 2 HP): **19/19** pada file baru;
pada `index.html` 2.39.0 uji 1–2 gagal (membuktikan masalahnya).
