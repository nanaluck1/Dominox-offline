# Patch T15 — ORADO "Pelanggaran lainnya" (isi nama & poin sendiri)

Basis: `index.html` 2.46.0 → `index-t15-lainnya.html` (`python3 dev/t15/apply_t15.py index.html index-t15-lainnya.html`).
Antisipasi perubahan aturan ORADO: jenis baru `o15` di kelompok "Lainnya (aturan tambahan)".
- Form menampilkan isian **Nama pelanggaran**, **Poin untuk lawan** (0–999) dan centang **Hitung sebagai pelanggaran berat**
  (bawaan aktif; ikut akumulasi 3 berat dalam 1 set = kalah set).
- Disimpan di `t.viol` seperti pelanggaran ORADO lain: `vt:'o15', ok:'lain', kind:<nama>, pts/tot:<poin>, brt:1|0`.
- Poin ditambahkan ke lawan; koreksi & hapus berlaku seperti biasa; sinkron per catatan tetap.

Uji: `t27-lainnya.js` 15/15; t23 43/43; t26 12/12; t19 19/19.
