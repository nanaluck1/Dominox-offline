# Patch T14 — layar "Pilih Pelanggaran"

Basis: `index.html` 2.45.0 → `index-t14-pilih.html` (`python3 dev/t14/apply_t14.py index.html index-t14-pilih.html`).
- Dropdown "Jenis pelanggaran" (bawaan HP) diganti tombol yang membuka layar **Pilih Pelanggaran**: kartu per kelompok
  (Ringan/Berat/Penalti ORADO, atau kategori denda biasa) dengan label pasal berwarna, pilihan berbulatan centang,
  tombol ← / ✕ (batal) dan **Konfirmasi Pelanggaran**. Warna mengikuti tema aplikasi.
- Berlaku di form pelanggaran ORADO dan form denda biasa (judul "Pilih Jenis Denda").
- `<select id="dnT">` tetap ada (tersembunyi) sebagai sumber nilai; data tersimpan tidak berubah.
- Baris "Akibat"/"Denda per kejadian" dirapikan dalam kotak.

Uji: `t26-pilih.js` 12/12; t23 43/43, t24 27/27, t25 10/10, t19 19/19; t17 sama dengan 2.45.0.
