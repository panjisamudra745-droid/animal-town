# ANIMAL TOWN 1.1.0 — Animal Character & Living NPC Expansion

## Ringkasan
Batch pengembangan yang fokus pada identitas **Animal-Only World** dan sistem kehidupan sosial NPC. Semua karakter (pemain & NPC) wajib berupa hewan antropomorfik.

## Perubahan utama

### 1. Species Catalog (`src/data/species.js`)
- Katalog spesies lengkap: fox, rabbit, cat, dog, bear, deer, wolf, raccoon, squirrel, otter, hedgehog, sheep, cow, duck, penguin, mouse, panda, frog, pig, dragon.
- Setiap spesies punya: body type, bentuk telinga, ekor, moncong, warna default, sifat, dan profesi yang cocok.
- Data pakaian, aksesori, gaya rambut, dan ekspresi terpusat.
- Validasi `isValidSpecies()` untuk menegakkan aturan animal-only.

### 2. Living NPC System (`src/systems/npc.js`)
- 12 NPC yang di-author secara manual, semuanya hewan antropomorfik.
- Setiap NPC memiliki: nama, spesies, profesi, rumah, zona kerja, kepribadian, dialog berdasarkan waktu (pagi/siang/sore/malam), hadiah favorit, dan sistem friendship (0–100).
- Jadwal harian sederhana: pagi menuju tempat kerja, siang bekerja, sore berkeliaran, malam pulang & tidur.
- Sistem hadiah dengan feedback dialog berbeda.
- Label tingkat hubungan: Asing → Dikenal → Kenalan → Teman dekat → Sahabat.

### 3. Character Studio (panel KARAKTER)
- Panel penuh untuk memilih spesies, warna bulu, warna rambut, gaya rambut, pakaian, aksesori, ekspresi, dan nama.
- Preview canvas real-time menggunakan renderer yang sama.
- Menyimpan ke save karakter aktif.
- Avatar emoji di HUD mengikuti spesies.

### 4. World & Zone identity
- Metadata zona: deskripsi, tema, material eksklusif, status unlock.
- Bangunan tambahan: Restoran Coco, Perpustakaan, Bengkel Toto, Kebun Bunga.
- NPC ditempatkan di dekat rumah/tempat kerja masing-masing (bukan posisi acak).

### 5. Renderer
- Anatomi spesies baru: squirrel, otter, hedgehog, duck, penguin, deer (tanduk).
- Warna default untuk spesies baru.
- Pakaian tambahan (apron, coat, overalls).
- Aksesori baru: hat, flower, backpack.

### 6. UI
- Tombol toolbar **PENDUDUK** untuk melihat daftar NPC, profesi, dan tingkat friendship.
- Login screen memakai katalog spesies lengkap.

## Yang belum (batch berikutnya)
- Pathfinding NPC penuh & interaksi antarsesama NPC.
- Gift inventory UI di dunia (saat ini melalui panel / proximity).
- Persistensi friendship ke save slot (struktur sudah disiapkan; integrasi full save payload menyusul).
- Seasonal visual variants & crop restrictions.
- Full main-story quest chain.
- Multiplayer production hardening.

## Kompatibilitas save
- Save lama (1.0.0-rc / 0.9.0) tetap dimuat.
- Field baru bersifat opsional dengan default aman.
- Tidak ada migrasi destruktif.

## Cara menjalankan
```bash
python3 -m http.server 8000
# buka http://localhost:8000
```

## Aturan mutlak yang ditegakkan
**ANIMAL TOWN TIDAK BOLEH MEMILIKI KARAKTER MANUSIA.**
Seluruh pemain, NPC, pedagang, dan karakter cerita wajib hewan antropomorfik.
