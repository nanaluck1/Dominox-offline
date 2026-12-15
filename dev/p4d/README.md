# Patch P4d — Status & riwayat sinkron, data peserta

- Hasil patch: `index-p4d-sinkron.html`, dibuat dari `index-p4c-pemulihan.html` (P4c):
  `python3 dev/p4d/apply_p4d.py index-p4c-pemulihan.html index-p4d-sinkron.html`
- Bug di 2.36.0 (dibuktikan `BL=1 F=index-baseline.html t12-sinkron.js`): check-in di HP A dan bayar di HP B
  bersamaan saling menghapus, karena daftar peserta dikirim dan ditimpa utuh.
- Perbaikan: peserta digabung per peserta dengan basis (`rp|id`, `rd|id` untuk yang dihapus). Peserta sama diubah di
  dua HP: check-in & bayar memakai waktu terbaru, data lain milik HP penerima.
- Nama HP (`dxo_devname`), waktu simpan terakhir (`dxo_savedat`), daftar HP lain (`dxo_peers`), riwayat sinkron
  (`dxo_syhist`), sidik hasil untuk peringatan "data beda", sinyal ringan tiap 3 menit saat tidak ada perubahan.
- Kartu "Status HP & Sinkron" di Lainnya → Data & backup.
- Uji: `t12-sinkron.js` (10) + semua uji sebelumnya: 176 lulus.
