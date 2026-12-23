/* DominoX — service worker
   Ganti VERSION setiap kali file aplikasi diperbarui, supaya HP mengunduh versi baru.
   VERSION ini juga satu-satunya sumber nomor versi: ditampilkan di menu "Tentang". */
const VERSION = 'dxo-2.63.0';
/* Cache pembaca skor (folder ocr/, ±15 MB) dipisah supaya TIDAK terhapus saat VERSION naik. */
const OCR_CACHE = 'dxo-ocr';

/* Wajib: kalau gagal, pemasangan dibatalkan. Hanya halaman utama. */
const REQUIRED = ['./index.html'];
/* Opsional: dicoba satu per satu; file yang belum ada tidak menggagalkan pemasangan. */
const OPTIONAL = ['./', './manifest.webmanifest', './icon-192-v2.png', './icon-512-v2.png', './icon-maskable-v2.png', './apple-touch-icon-v2.png', './ocr-worker.js', './qr.js'];
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800;900&family=Inter:wght@400;500;600;700;800&display=swap';

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    await c.addAll(REQUIRED.map((u) => new Request(u, { cache: 'reload' })));
    await Promise.allSettled(OPTIONAL.map((u) => c.add(new Request(u, { cache: 'reload' }))));
    /* huruf: dicoba, tidak wajib */
    try { const r = await fetch(FONT_CSS); if (r.ok) await c.put(FONT_CSS, r); } catch (err) {}
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== VERSION && k !== OCR_CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (e) => {
  if (e.data === 'skipWaiting') self.skipWaiting();
  else if (e.data === 'version' && e.source) e.source.postMessage({ type: 'version', version: VERSION.replace(/^dxo-/, '') });
});

/* simpan ke cache tanpa memutus respons; waitUntil supaya tidak terpotong */
function store(e, c, req, res) { e.waitUntil(c.put(req, res).catch(() => {})); }

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  /* Halaman klasemen publik (k.html) & kebijakan privasi: selalu dari internet, jangan diganti aplikasi */
  if (url.origin === self.location.origin && /\/(k|privasi)\.html$/.test(url.pathname)) return;

  /* Halaman: ambil dari cache dulu (cepat & tanpa sinyal) */
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      const c = await caches.open(VERSION);
      return (await c.match('./index.html')) || (await c.match('./')) || fetch(req);
    })());
    return;
  }

  /* Pembaca skor self-host (folder ocr/): cache permanen lintas versi */
  if (url.origin === self.location.origin && /\/ocr\//.test(url.pathname)) {
    e.respondWith((async () => {
      const c = await caches.open(OCR_CACHE);
      const hit = await c.match(req, { ignoreSearch: true });
      if (hit) return hit;
      try { const r = await fetch(req); if (r.ok && r.status === 200) store(e, c, req, r.clone()); return r; }
      catch (err) { return new Response('', { status: 504 }); }
    })());
    return;
  }

  /* Huruf Google & mesin pembaca skor (jsDelivr): simpan saat pertama dimuat */
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com' || url.hostname === 'cdn.jsdelivr.net') {
    e.respondWith((async () => {
      const c = await caches.open(VERSION);
      const hit = await c.match(req);
      if (hit) return hit;
      try {
        const r = await fetch(req);
        /* respons opaque tidak bisa dicek isinya, jadi hanya simpan yang pasti sukses (ok) */
        if (r.ok) store(e, c, req, r.clone());
        return r;
      } catch (err) { return new Response('', { status: 504 }); }
    })());
    return;
  }

  /* File aplikasi lain di domain yang sama */
  if (url.origin === self.location.origin) {
    e.respondWith((async () => {
      const c = await caches.open(VERSION);
      const hit = await c.match(req, { ignoreSearch: true });
      if (hit) return hit;
      try { const r = await fetch(req); if (r.ok) store(e, c, req, r.clone()); return r; }
      catch (err) { return new Response('', { status: 504 }); }
    })());
  }
});
