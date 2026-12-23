# T28 — Akun Google & Tim Panitia (Super Admin)

Patch: `python3 dev/t28/apply_t28.py index.html index-t28-google.html <GOOGLE_CLIENT_ID>`.
Server: `server/cloudflare/worker.js` (tabel baru `sessions`, `team`; kolom `rooms.owner`, `events.who` — di database D1 yang sama).

## Cara kerja
- **Super Admin = pembuat turnamen.** Di HP pembuat (admin utama): ☰ Lainnya → Pengaturan → *Tim Panitia & akun Google* → **Aktifkan Tim Panitia**
  (masuk Google bila belum; sinkron online ikut dinyalakan). Akun itu menjadi Super Admin.
- **Kelola Tim Panitia**: tambah email Gmail + peran: Admin, Admin Zona (pilih zona), Operator Skor / Wasit (meja & grup), Operator Peserta, Layar TV.
- Anggota: masuk dengan Google, gabung dengan kode → peran langsung berlaku tanpa PIN (diperbarui tiap ±1 menit; dicabut = langsung mode lihat).
- **Ketat**: server menolak tarik/kirim data dari akun yang tidak terdaftar; Layar TV hanya bisa menarik. Turnamen yang belum mengaktifkan Tim Panitia tetap seperti dulu.
- **PIN tetap cadangan**: tombol gembok menawarkan "Masuk dengan Google" dan "Pakai PIN (cadangan)"; perubahan lewat PIN terkirim setelah HP masuk Google dengan akun terdaftar.
- Riwayat Aktivitas mencatat nama & email Google pelaku dan perubahan Tim Panitia.

## Yang dibutuhkan: Google OAuth Client ID
console.cloud.google.com → buat project → APIs & Services → OAuth consent screen (External, isi nama aplikasi & email) →
Credentials → Create credentials → OAuth client ID → Web application → Authorized JavaScript origins: `https://nanaluck1.github.io`.
Client ID dipasang di aplikasi (argumen apply_t28.py) dan di Worker (`GOOGLE_CLIENT_ID` di wrangler.toml [vars]).

Uji: `t40-server.js` 27/27 (server), `t41-tim.js` 21/21 (3–4 HP, server lokal `wrangler dev --var TEST_GOOGLE:1`, login tiruan `uji:` hanya aktif di mode uji lokal).
Regresi pada index-t28-google.html sama dengan versi live: t37 28/28, t33 11/11, t32 25/25, t36 16/16, t35 7/7, t34 5/5, t31 16/16, t39 6/6,
operator p3/t6 33/33, p1b 14/14, p2 19/19, p4a 23/23, p4b 8/8, p4c 19/19, r1 40/40, r2 16/16, r3 47/47, r4 26/26, r5 9/9.
