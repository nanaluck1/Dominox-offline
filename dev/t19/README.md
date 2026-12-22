# T19 — Koreksi ronde lewat modul angka

Dibuat dari `index.html` (2.50.0): `python3 dev/t19/apply_t19.py index.html index-t19-koreksi.html`

- Tombol ✎ di riwayat ronde sekarang membuka lembar **KOREKSI RONDE n** (ORADO: `· SET s`), bukan kotak input lama.
- Dua kolom (Merah/Biru) berisi nilai lama; ketuk kolom untuk memilih, angka pertama mengganti nilai.
- Tombol angka, C, ⌫, ×2 (dan +50 untuk ORADO), **BATAL**, **SIMPAN KOREKSI** (nonaktif bila keduanya kosong).
- Papan ketik: angka, Backspace, Tab (pindah tim), Enter (simpan), Esc (tutup).
- Penyimpanan tetap lewat jalur lama `skxAdd()` (mode edit), jadi balak, riwayat, draf, dan sinkron tidak berubah.
- Baris khusus (Apollo/akhir set) tidak bisa dikoreksi angkanya, sama seperti sebelumnya.

Uji: `cd dev/t19 && F=index-t19-koreksi.html node t31-koreksi.js` → 16/16.

Layar: `layar-koreksi.png`.
