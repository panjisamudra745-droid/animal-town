# ANIMAL TOWN 1.4.0 — Panduan Online Pemula

Panduan ini memasang **website game** di Netlify dan **server multiplayer** di Render. Kerjakan lewat browser HP/komputer. Untuk sekarang ini tahap uji coba online, bukan peluncuran MMO publik.

## Yang perlu diketahui dulu

- Game online saat ini menyinkronkan pemain, gerakan, emote, chat, dan status online.
- Batas 50 adalah batas masuk server, **bukan** hasil tes 50 pemain bersamaan.
- Akun/password, inventaris dan ekonomi cloud yang aman, serta penyimpanan dunia permanen belum tersedia.
- Paket ini memakai Render Free untuk percobaan. Server gratis bisa tidur saat tidak dipakai dan penyimpanan lokalnya tidak permanen. Jadi jangan gunakan untuk progres penting atau umumkan sebagai server 24 jam.
- Jangan pernah memasukkan password, token rahasia, atau data pembayaran ke file game.

## Bagian A — Upload source ke GitHub

1. Buka https://github.com lalu buat akun / masuk.
2. Buat repository baru bernama `animal-town`.
3. Pilih **Add file → Upload files**.
4. Ekstrak ZIP ini terlebih dahulu. Upload isi folder project (termasuk `index.html`, `src`, `server`, `package.json`, dan `render.yaml`), bukan file ZIP-nya.
5. Tekan **Commit changes**.

## Bagian B — Jalankan server multiplayer di Render

1. Buka https://render.com dan daftar / masuk.
2. Pilih **New → Blueprint**.
3. Hubungkan akun GitHub, lalu pilih repository `animal-town`.
4. Render akan membaca `render.yaml`. Periksa nama service `animal-town-online`, region Singapore, dan plan Free.
5. Tekan **Apply** / **Deploy**.
6. Tunggu status service menjadi **Live**.
7. Buka alamat service Render, misalnya `https://animal-town-online.onrender.com/health`.
8. Jika berhasil, akan tampil data JSON dengan `"ok": true`. Catat domain service-nya.

Jika Render meminta konfirmasi biaya atau memilih plan berbayar, jangan lanjutkan pembayaran. Plan Free cukup untuk percobaan, dengan batasan tidur dan penyimpanan sementara.

## Bagian C — Pasang website game di Netlify

1. Buka https://app.netlify.com dan daftar / masuk.
2. Pilih **Add new project → Import an existing project**.
3. Hubungkan GitHub dan pilih repository `animal-town`.
4. Build command kosong; publish directory isi dengan `.` (titik).
5. Tekan **Deploy**.
6. Setelah selesai, buka URL Netlify yang diberikan. Pastikan halaman login ANIMAL TOWN muncul.

## Bagian D — Hubungkan game ke server

1. Buka URL game dari Netlify.
2. Masuk ke game seperti biasa.
3. Buka tombol **SOSIAL**.
4. Di kolom alamat server, isi alamat WebSocket dari domain Render dengan format:
   `wss://NAMA-SERVICE.onrender.com`
5. Ganti `NAMA-SERVICE` dengan domain Render milikmu. Jangan tambahkan `/health`.
6. Tekan **Hubungkan** / **Connect**.
7. Cek apakah status koneksi menunjukkan terhubung dan jumlah pemain online muncul.

Catatan: website Netlify memakai HTTPS, jadi koneksi server harus `wss://`, bukan `ws://`.

## Bagian E — Tes bareng teman

1. Kirim URL Netlify ke satu teman.
2. Minta teman membuka game di browser lain/HP lain.
3. Kalian berdua masukkan alamat `wss://...onrender.com` yang sama di menu SOSIAL.
4. Tekan Hubungkan.
5. Pastikan karakter satu sama lain terlihat bergerak dan chat diterima.

Kalau gagal:
- Pastikan Render berstatus **Live**.
- Buka `https://DOMAIN-RENDER/health`. Harus menunjukkan `ok: true`.
- Periksa alamat server di menu SOSIAL: harus `wss://` dan domain Render yang tepat.
- Tunggu sebentar jika server Free sedang bangun dari kondisi tidur, lalu coba Hubungkan lagi.

## Batasan dan langkah sebelum dibuka untuk umum

Server saat ini prototipe: belum ada login akun yang terverifikasi, moderasi/admin, penyimpanan cloud permanen untuk inventaris/rumah, database produksi, perlindungan abuse yang memadai, atau uji beban. Jangan gunakan data pribadi dan jangan menganggap batas 50 sebagai jaminan performa. Untuk server publik yang stabil, perlu upgrade arsitektur, keamanan, database persisten, backup, monitoring, dan tes beban terlebih dahulu.
