# Patch T11 — Format ATURAN ORADO (The Law of Domino 101 · 2026)

Basis: `index.html` versi 2.42.0. Hasil: `index-t11-orado.html`. `index.html`/`sw.js` tidak diubah.

```
python3 dev/t11/apply_t11.py index.html index-t11-orado.html
```
Modul: `orado.js`, gaya: `orado.css`. Turnamen tanpa pilihan ORADO tidak berubah sama sekali.

## Keputusan penyelenggara (tidak diatur jelas di dokumen)
1. Babak grup/liga **tidak** Best of 3: 1 partai = 1 set sampai 101. Klasemen tetap memakai skor partai (sa/sb).
2. Final Best of 5 **opsional** (umumnya Best of 3).
3. Apollo tidak berlaku bila 101 tercapai di ronde pertama.
4. Akumulasi 3 pelanggaran berat dihitung **dalam 1 partai**.

## Setting turnamen
Format, grup & poin → centang **Aturan ORADO** (+ opsional **Final Best of 5**). Babak gugur otomatis Best of 3.
Data: `t.orado = {on, f5}` (ikut sinkron & backup sebagai data pengaturan).

## Penghitung skor (mode ORADO)
- Set dimenangkan tim pertama yang mencapai **≥101** (Psl 10j). Grup: partai selesai setelah 1 set. KO: Best of 3 /
  final Best of 5 (Psl 11) — penghitung kini juga bisa dipakai di KO.
- **Balak pembuka** mulai lagi dari 0 setiap set baru (Psl 9d).
- **Apollo** (Psl 12d): menang set saat lawan 0 = 2 set (KO). Tidak berlaku bila 101 di ronde pertama atau menang
  7 balak. Di grup hanya dicatat sebagai keterangan.
- **7 Balak / 1 seri lengkap** (Psl 8e): tombol khusus, set langsung dimenangkan, skor digenapkan 101.
- Tombol bantu poin ronde (Psl 12c): **×2 habis dua ujung**, **+50 balak sempurna** (pada kotak tim pemenang ronde).
- Tombol **+11 LEWAT 30 DTK** di timer (Psl 10k).
- Partai selesai → tombol tambah putaran nonaktif; KO yang belum selesai tidak bisa disimpan.
- Simpan: grup `sa/sb` = skor set; KO `sets` (set Apollo dicatat dua kali), `sa/sb` = jumlah set, `w`.
  Rincian di `m.rd` (`o:1`, `r:[[merah,biru,balak,set,(khusus)]]`, `sets`, `res`).

## Pelanggaran (mode ORADO) — poin DITAMBAHKAN ke lawan
| Jenis | Akibat |
|---|---|
| Ringan: menyentuh/mengatur batu, suara mengganggu, bertanya di luar aturan | peringatan; setiap ke-2 dalam 1 set = +11 lawan & dihitung 1 berat |
| Berat: berbicara, tidak menurunkan batu yang diangkat, mengintip, kode/isyarat, koordinasi, alat bantu | +11 lawan |
| Melebihi 30 detik | +11 lawan |
| Batu tidak sesuai / sebelum giliran | +25 lawan |
| Pass palsu sisa ≥4 batu | +50 lawan, ronde berakhir (baris "pass palsu" otomatis, balak maju) |
| Pass palsu sisa ≤3 batu | kalah set; lawan <51 → 101, selain itu +75 |
| Setiap akumulasi berat ke-3 dalam 1 partai | kalah set (skor pemenang set digenapkan 101*) |

Semua penalti ≥11 dihitung pelanggaran berat (Psl 14b-1). Catatan disimpan di `t.viol` (`sanksi:'denda'`, `or:1`,
`os`=set, `ok`=jenis) → ikut sinkron per catatan (T8), Riwayat, izin operator skor/wasit.

\* Dokumen tidak menyebut skor set yang dimenangkan karena 3 pelanggaran berat; dipakai pembulatan 101 seperti Psl 8e
agar pemenang set selalu berskor lebih tinggi. Perlu dikonfirmasi penyelenggara.

## Di luar lingkup
Kategori Single (Psl 13) belum didukung.

## Uji
`t23-orado.js` 40/40.
