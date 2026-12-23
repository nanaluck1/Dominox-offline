# T42 — Keterangan "MENANG SET PENENTU" (2.66.0)

Patch: `python3 dev/t42/apply_t42.py index-t41-satuset.html index-t42-penentu.html`. `k.html` juga berubah; server tidak berubah.

- Format 2 set: bila set 1–1 dan jumlah poin sama, bagan (gambar & TV) memberi label `MENANG SET PENENTU 102–84`, sejajar dengan `MENANG POIN 181–160`.
- Keterangan yang sama ada di kartu partai, penghitung, ringkasan, dan halaman publik. Saat dimainkan: `● LIVE · SET PENENTU`.
- Dihitung dari skor set tersimpan (`decTxt`), jadi hasil lama ikut. Best of 3 dan 5 tidak diberi label.

Uji: `t58-penentu.js`.
