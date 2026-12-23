# T37 — Skor berjalan dan poin tiap set di halaman publik (2.63.0)

Patch: `python3 dev/t37/apply_t37.py index-t36-hemat.html index-t37-skorset.html`. `k.html` juga berubah; server sama dengan T36.

- Dulu hanya set yang sedang dimainkan yang dikirim: begitu set 1 selesai, poinnya (mis. 57–107) hilang dan tersisa kedudukan set 0–1.
  Sekarang `m.lv.h` memuat poin set yang sudah selesai dan `m.lv.bo` jumlah set maksimal.
- Halaman publik diperbarui segera setelah sinkron membawa perubahan (`pubKick`, paling sering tiap 5 detik), bukan menunggu giliran 12 detik.
- Partai LIVE yang tidak memakai Penghitung skor diberi keterangan "Skor berjalan belum dicatat panitia".

Uji: `t54-skorset.js` (wrangler dev lokal).
