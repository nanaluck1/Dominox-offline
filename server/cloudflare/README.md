# Server DominoX di Cloudflare (pengganti Supabase)

Worker `dominox-offline-api` (https://dominox-offline-api.ceper.workers.dev, terpasang 22 Des 2026) + database D1 `dominox-offline` (ea695a60-e605-4d8b-9e51-09779988283a, tabel sudah dibuat).
Terpisah dari Worker/database aplikasi lain di akun yang sama.

Isi: sinkron antar-HP (`dxo_room_create`, `dxo_room_get`, `dxo_push`, `dxo_pull`, `dxo_snap`),
link publik peserta (`dxo_pub_set`, `dxo_pub_get`, `dxo_pub_close`) dan gambar tema AI (`/functions/v1/dx-theme-ai`).
Alamat dan bentuk permintaan sama dengan server lama, jadi aplikasi cukup diganti alamatnya (dev/t26/apply_t26.py).

## Memasang
Lewat dasbor: Workers & Pages → Create → Worker bernama `dominox-offline-api` → Edit code → tempel `worker.js` → Deploy.
Lalu Settings → Bindings → D1 database, nama variabel `DB`, pilih `dominox-offline`.
Opsional: Settings → Variables and Secrets → secret `GEMINI_API_KEY` (untuk gambar tema AI).

Lewat wrangler: `npx wrangler deploy` di folder ini (butuh token dengan izin Workers Scripts: Edit + D1: Edit).

Perbedaan: Supabase Realtime (websocket) tidak ada; HP panitia tetap saling sinkron otomatis tiap ±6 detik.
Data sinkron lama di Supabase tidak ikut pindah (server lama sedang dijeda); HP admin mengirim ulang salinan turnamen ke server baru pada kiriman pertama.
