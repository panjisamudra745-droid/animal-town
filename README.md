# ANIMAL TOWN 1.4.0

Cozy Animal Life Simulation · Open World · Multiplayer Prototype

## Fitur utama
- 10 wilayah yang saling terhubung, landmark, material khusus, rahasia, dan NPC hewan.
- Progres cerita utama, 7 misi wilayah, serta 4 misi harian dengan reset kalender.
- Sistem kalender: jam, hari, 4 musim, cuaca harian; hujan mempercepat pertumbuhan tanaman.
- 16 pencapaian dengan progres otomatis, hadiah koin/XP, dan perlindungan klaim ganda.
- Farming, fishing, mining, woodcutting, gathering, cooking, crafting, livestock, toko, rumah, furnitur, chest, tungku.
- Character Studio dengan spesies, warna, rambut, pakaian, aksesori, ekspresi; semua karakter adalah hewan antropomorfik.
- NPC dengan jadwal, dialog, hadiah, dan pertemanan.
- Save lokal multi-slot (maksimum 5), backup, pemulihan save, serta migrasi progres.
- Server WebSocket untuk presence, gerakan, emote, chat, reconnect, dan batas koneksi 50 pemain.

## Menjalankan game
Butuh Node.js 18+ dan Python 3+.

Terminal 1:
```bash
node server/server.js
```
Terminal 2 dari folder project:
```bash
python3 -m http.server 8000
```
Buka `http://localhost:8000`. Untuk online, buka panel Sosial dan sambungkan ke `ws://localhost:8080` atau alamat LAN server.

## Tentang penggabungan versi
Build ini memakai source v1.3.0 sebagai basis terbaru, lalu memeriksa dan mempertahankan fitur v1.0.0 Release Candidate yang masih relevan: kalender, musim, cuaca, stok toko harian, transaksi tervalidasi, misi harian, dan progres discovery. Source lama tidak menimpa sistem dunia/karakter/NPC yang lebih baru.

## Batas rilis
Ini adalah development build yang dapat dimainkan, bukan MMO publik yang sudah selesai. Batas 50 adalah admission cap server, bukan bukti performa stabil 50 pemain bersamaan. Inventori, ekonomi, misi, dan rumah belum sepenuhnya authoritative/cloud-persisted. Hosting WSS publik, pengujian Android fisik, browser lintas perangkat, dan load test 50 pemain belum diverifikasi. Lihat `RELEASE_STATUS.md`, `TEST_REPORT.md`, dan `tests/NOT_TESTED.txt`.
