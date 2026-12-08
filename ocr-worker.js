/* DominoX Offline — pembungkus worker pembaca skor (Tesseract).
   Dibuat satu domain dengan aplikasi supaya file mesin OCR ikut disimpan service worker
   dan tetap bisa dipakai tanpa sinyal setelah diunduh sekali. */
importScripts('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/worker.min.js');
