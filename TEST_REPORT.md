# Animal Town 1.4.0 — Test Report

Dibuat otomatis oleh `tests/run_all.py` pada 2026-12-05 16:51 UTC (Node v22.16.0). Hanya tes yang benar-benar dijalankan yang ditulis PASS.

**Ringkasan: 63 PASS, 0 FAIL, 1 NOT TESTED, dari 64 pemeriksaan.**

## Syntax (node --check, 38 file JS)

- PASS: semua file JS valid

## Save system (Node, localStorage mock)

- PASS: migrasi save v1 -> v2
- PASS: save lama tidak dihapus
- PASS: save/load slot aktif
- PASS: buat karakter baru
- PASS: validasi nama kosong
- PASS: batas slot 5
- PASS: ganti karakter aktif
- PASS: hapus karakter
- PASS: recovery dari backup saat save rusak
- PASS: data rusak diarsipkan, bukan dihapus

## Home/furnitur/chest/tungku (Node)

- PASS: rumah baru punya layout awal dan stok furnitur
- PASS: rumah memiliki tingkat, kepemilikan, dan kapasitas dasar
- PASS: upgrade rumah level 2 membuka kapasitas chest 30 slot
- PASS: upgrade ditolak jika koin tidak cukup
- PASS: level maksimum dan kapasitas chest level 4
- PASS: pasang furnitur memakai stok
- PASS: tidak bisa pasang tanpa stok
- PASS: batas ruangan ditolak
- PASS: tumpang tindih ditolak
- PASS: area pintu tidak boleh diblokir
- PASS: pindah furnitur
- PASS: pindah ke tempat terisi gagal & posisi tetap
- PASS: rotasi furnitur mengubah footprint dan tetap valid
- PASS: rotasi furnitur tidak dikenal ditolak
- PASS: hapus mengembalikan ke stok
- PASS: beli furnitur memotong koin
- PASS: beli ditolak: koin kurang / id tak dikenal
- PASS: chest terpasang kosong
- PASS: simpan ke chest
- PASS: simpan melebihi isi tas ditolak
- PASS: chest berisi tidak bisa dihapus
- PASS: ambil dari chest lalu hapus
- PASS: kapasitas chest 20 slot ditegakkan
- PASS: kapasitas chest meningkat sesuai tingkat rumah
- PASS: tungku butuh bahan
- PASS: tungku mulai & konsumsi bahan
- PASS: hasil belum bisa diambil sebelum selesai
- PASS: tungku bekerja tidak bisa dihapus
- PASS: selesai & ambil batang kristal
- PASS: migrasi houseItems lama -> stok
- PASS: validateHome membuang data rusak/tumpang tindih/di luar batas
- PASS: layout, rotasi, dan upgrade tersimpan -> dimuat kembali sama
- PASS: normalizeInventory memperbaiki qty dan melengkapi item dasar

## Server multiplayer (LOCAL test 127.0.0.1)

- PASS: health, profile/appearance sync, movement validation, chat, disconnect

## Feature audit (pemeriksaan keberadaan hook)

- PASS: ten region declarations, biome renderer, starter gameplay interactions
- PASS: character customization layers and fishing timing minigame hooks
- PASS: stable generated mineable rock nodes
- PASS: v1.3 zone content, unlock rules, secrets and quest panels

## Capacity multiplayer (50 pemain)

- PASS: one shared world admits 50 players and rejects player 51

## achievements-test.mjs

- PASS: 16 achievements, progress, claim, duplicate-claim protection, level milestones

## activities-test.mjs

- PASS: crop planting, growth state, quality harvest and inventory integration
- PASS: fish selection uses location and time windows
- PASS: recipe validation is atomic and tool upgrade affects gathering tier

## core-test.mjs

- PASS: quest progress, validation, single-claim rewards and daily reset
- PASS: economy buy/sell, stock limits, quantity and balance validation
- PASS: core state migration and calendar/season/weather transitions

## panel-render-test.mjs

- PASS: map, quest, and achievement panels render ten zones, seven side quests, and 16 achievements

## world-progress-test.mjs

- PASS: ten living zones, landmarks, exclusive resources, animal NPC coverage
- PASS: item catalog, regional fishing, farm crop, recipes
- PASS: main quest progression, side quest progress, single-claim reward, unlock checks, migration

## world-test.mjs

- PASS: deterministic world generation across isolated client imports
- PASS: mineable rock nodes are populated

## UI di Chromium headless (Playwright)

- NOT TESTED: Chromium Playwright belum terpasang pada lingkungan ini

## NOT TESTED

- NOT TESTED: Chromium Playwright belum terpasang pada lingkungan ini
- NOT TESTED: Chromium Playwright browser UI test may be unavailable if the runtime/browser is not installed.
- NOT TESTED: Physical Android device performance and touch-control testing not performed in this environment.
- NOT TESTED: Public internet WSS deployment and cross-network multiplayer testing not performed.
- NOT TESTED: Sustained 50-player movement/chat/load test not performed; 50 is only the server admission cap.
- NOT TESTED: Production authentication, cloud save, authoritative inventory/economy/home persistence, moderation/report workflow, and operational monitoring are not implemented.
