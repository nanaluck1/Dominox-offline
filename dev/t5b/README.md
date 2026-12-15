# Patch T5b — Arsip & template turnamen

- Hasil patch: `index-t5b-arsip.html`, dibuat dari `index.html` versi 2.38.0:
  `python3 dev/t5b/apply_t5b.py index.html index-t5b-arsip.html`
- Arsip: `db.tourArch` (peta turnamen → waktu diarsipkan, per HP, tidak ikut sinkron). Turnamen terarsip disembunyikan
  dari menu samping dan pemilih turnamen, tampil di bagian "Arsip" di Beranda, tetap masuk Rekap musim.
- Template: `org.templates` per komunitas. Menyimpan pengaturan turnamen tanpa peserta, jadwal, hasil, sponsor,
  tempat, tanggal. "Dari template" membuat turnamen baru dengan pengaturan itu.
- Hanya admin utama. Tercatat di Riwayat aktivitas.
- Uji: `t16-arsip.js` (11) + semua uji sebelumnya: 212 lulus.
