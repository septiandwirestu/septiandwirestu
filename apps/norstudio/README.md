# Norstudio

Dashboard kontrol **Learning Permission** untuk role Creative Skills (Art Director, Graphic & Brand, Illustrator).
Berjalan di Cloudflare Workers dengan database D1, di `norstudio.septiandwirestu.com`.

- `src/worker.js`: API dan penjaga login (kode akses lewat secret `PASSCODE`; tanpa itu hanya Cloudflare Access yang lolos).
- `public/*.html`: halaman. Jalankan `node scripts/build-page.mjs` untuk membuat ulang `src/page.js`.
- `schema.sql`, `seed.sql`: tabel dan sumber awal.
- Endpoint `/api/agent/*` dipakai role terjadwal, dijaga secret `AGENT_TOKEN`, dan hanya menerima tulisan saat izin belajar role itu aktif.

Secret tidak disimpan di repo. Atur dengan `wrangler secret put PASSCODE` dan `wrangler secret put AGENT_TOKEN`.
