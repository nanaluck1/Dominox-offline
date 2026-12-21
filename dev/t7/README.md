# Patch T7 — Hapus fitur Preset Aturan

- Hasil patch: `index-t7-tanpapreset.html`, dibuat dari `index.html` versi 2.38.0:
  `python3 dev/t7/apply_t7.py index.html index-t7-tanpapreset.html`
  Script yang sama juga berlaku untuk hasil T6/T6b (diuji pada `index-t6b-denda.html`).
- Dihapus: tombol "Preset aturan" di Pengaturan → Format, grup & poin; dialog preset (Terapkan / simpan 💾);
  `PRESET_KEYS`, `PRESET_DEF`, `presets()`, `DX.presets`, `presetSummary`; nama `presets` di daftar izin zona dan
  daftar pembungkus aksi.
- Dipertahankan: semua pengaturan format/poin/KO/meja; kolom `t.preset` pada turnamen lama (tidak dibaca lagi, tetap
  ikut backup/sinkron/terima file); `localStorage dxo_presets` (tidak dibaca, tidak dihapus). Nilai yang dulu
  diisi preset sudah tersimpan langsung di turnamen, jadi turnamen lama berjalan sama.
- Uji: `t18-tanpapreset.js` (15) — versi lama gagal 4 uji (preset masih ada), versi baru 15/15.

## File gabungan T6 + T6b + T7
- `index-gabungan-t6-t6b-t7.html`, dibuat berurutan dari `index.html` 2.38.0:
  ```
  python3 dev/t6/apply_t6.py   index.html            index-t6-skor.html
  python3 dev/t6b/apply_t6b.py index-t6-skor.html    index-t6b-denda.html
  python3 dev/t7/apply_t7.py   index-t6b-denda.html  index-gabungan-t6-t6b-t7.html
  ```
- Uji pada file gabungan: t17 66/66, t18 15/15, t16 bagian non-timer lulus, uji lama P1a–T5a sama dengan baseline.
