# ANIMAL TOWN 1.4.0 — Living Progression & Achievements

## Integrasi
- Menggunakan v1.3.0 sebagai basis terbaru agar world map, 10 zona, NPC, character studio, rumah, save slots, dan multiplayer stability tidak mundur.
- Mempertahankan fitur dari v1.0.0 RC yang masih ada pada basis terbaru: shop dengan stok harian, transaksi beli/jual tervalidasi, 4 daily quests, kalender jam/hari, 4 musim, cuaca deterministik, bonus pertumbuhan saat hujan, dan discovery wilayah.

## Fitur baru
- 16 achievement: eksplorasi, pertanian, memancing, pertemanan, hadiah NPC, pembukaan zona, rahasia, misi wilayah, dan level.
- Progress achievement dihitung dari progres game yang tersimpan; tidak perlu mengulang aktivitas setelah reload.
- Hadiah koin dan XP dapat diklaim satu kali; klaim ganda ditolak.
- Panel Pencapaian ditambahkan ke toolbar dan menampilkan progres serta status klaim.
- `achievementClaims` ditambahkan secara backward-compatible ke save karakter.

## QA
- Test baru memeriksa jumlah achievement, progres, klaim hadiah, proteksi klaim ganda, dan milestone level.
- Hasil lengkap ada di `TEST_REPORT.md`. Fitur online publik dan perangkat fisik tetap belum diklaim teruji.
