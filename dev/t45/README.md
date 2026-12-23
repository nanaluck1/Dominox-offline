# T45 — Tombol Umumkan bolak-balik (2.68.0)

Patch: `python3 dev/t45/apply_t45.py index-t44-henti.html index-t45-bolakbalik.html`. Server tidak berubah.

- Selama meja diumumkan, tombol speakernya menjadi "■ Stop". Ketuk lagi = berhenti; ketuk sekali lagi = diumumkan dari awal.
- Berhenti, bukan jeda: `speechSynthesis.pause()` tidak andal di Android.

Uji: `t62-bolakbalik.js`.
