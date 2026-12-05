# Changelog\n\n## 0.3.0 — world and gameplay expansion\n- Expanded the world dimensions and added Snow Valley, Flower Garden, Crystal Cave, and Secret Island, bringing the named region count to ten.\n- Added region-specific ground palettes, mineable rocks, respawning trees/rocks, woodcutting, mining, pond fishing, basic livestock feeding/products, shop selling, and starter cooking/crafting recipes.\n- Added shop and crafting navigation, expanded map list, and adjusted the toolbar for horizontal scrolling.\n- Extended server movement bounds and facing-direction relay for the larger map.\n- These are starter gameplay loops; they are not full production systems.\n

## 0.2.0 — development update
- Added an original Web Audio ambience layer and synthesized UI, planting, harvest, coin, talk, and movement sounds.
- Added persisted music/effect volume and mute settings, accessible from the new Settings toolbar panel.
- Added crop watering; watered turnips use a shorter growth threshold.
- Character custom color is now respected by the renderer; directional facing is reflected in eye placement.
- Added basic WebSocket message rate limiting, chat cooldown, movement-rate bounds, duplicate-join protection, and oversized/fragmented-frame rejection.
- Added controls, server setup, and database/persistence documentation.

## 0.1.0 — supplied prototype
- Canvas world, mobile joystick, six connected districts, NPCs, farming, inventory, quests, house furnishing, local save, and basic WebSocket presence/movement/chat.

## 0.4.0 — Character Studio & Fishing
- Added an in-game Character Studio panel for editing player name, species, body color, hair style, outfit, accessory, and expression.
- Persisted new appearance fields through the existing local save snapshot.
- Added pixel-shaped procedural cosmetic layers for local and remote characters; network appearance visibility depends on the existing server relaying character metadata.
- Replaced chance-only pond interaction with a timing-based fishing loop: cast, wait for bite, reel before timeout.
- Added UI styling and feature-audit checks.
- This remains a development build: no authored sprite-sheet set, account system, cloud database, production multiplayer, or external hosting is claimed.

- Added `TEST_REPORT.md` with verified automated checks and explicitly untested release areas.

## 0.5.0 (partial — Character & Home phase, in progress)
- Save system v2: versioned registry, migration from v1 (old key kept), automatic backup, corrupt-save archive + recovery.
- Character slots (max 5): create, switch, delete; each slot has its own progress. UI: Karakter → "Ganti / Buat Karakter".
- tests/save-test.js (10 checks, Node, mocked localStorage).
- (Completed in the section below.)

## 0.5.0 — Karakter & Rumah (Batch 1, selesai)
- Rumah pribadi ("Rumahku", dengan pintu di dunia): interior 12×8 petak, berjalan di dalam, keluar lewat pintu.
- 8 furnitur: kursi (duduk), meja, lampu (nyala/mati, cahaya malam), tanaman (disiram), tempat tidur (tidur → pagi), lemari (buka Studio Karakter), chest (20 slot, simpan/ambil), tungku (1 bijih + 1 kayu → batang kristal, 20 dtk).
- Toko furnitur, tas dekorasi, pasang / pindah / simpan-kembali; ketuk lantai atau panah + E; validasi batas ruangan, tumpang tindih, dan pintu tidak boleh terhalang.
- Layout rumah disimpan di save slot (`home`), dengan validasi saat dimuat dan migrasi dari `houseItems` lama (save lama tidak dihapus).
- Studio Karakter: pratinjau langsung (canvas) dengan putar arah, tambah warna rambut.
- Perbaikan bug dari audit: slot karakter baru tidak lagi membuat panel crash (inventory dinormalisasi); mengetik di input tidak lagi menggerakkan karakter / memicu aksi; nama item benar di inventory; pohon tidak lagi muncul di dalam bangunan; typo "LEMPAR KAIL".
- Arsitektur: registry panel (`src/ui/panels.js`), data item (`src/data/items.js`), logika murni yang dapat dites di Node (`home.js`, `inv.js`).
- Tes: `tests/run_all.py` menjalankan semua suite dan menulis `TEST_REPORT.md` otomatis.

## 0.6.0-dev.1 — Shared World Foundation
- Replaced per-session random decoration placement with deterministic seeded world generation so clients load matching tree, flower, NPC spawn, and resource-node coordinates.
- Added 36 generated mineable rock deposits, visible in the renderer and included in collision checks; this repairs the 0.5.0 empty-rock-array mining blocker.
- Standardized multiplayer room identity to `animal_town_world`; the server health endpoint reports the logical world and capacity.
- Added a server-enforced 50-player admission cap; the 51st player receives a full-world error.
- Extended multiplayer player snapshots/updates to carry the existing Character Studio cosmetic fields.
- Added local capacity coverage and changed missing Playwright browser binaries to `NOT TESTED` rather than a misleading product failure.
- This is a development batch, not a public online release. No production account/database/TLS deployment or external-network test is included.

## Packaging note
The delivered archive is named `ANIMAL_TOWN_0.6.0_DEV_BATCH.zip` to reflect its verified scope. It is intentionally not labeled v2.0.0 Full Release because the account/database, production security, public hosting, cloud persistence, full gameplay expansions, and sustained online load testing requirements remain incomplete.

## 0.7.0-dev.1 — Player Profile & Appearance Sync
- Added editable username and short biography to the active local character profile.
- Added profile migration defaults for existing v0.5/v0.6 saves and new character slots.
- Expanded normalized multiplayer player state to include username, bio, species, body/hair colors, hairstyle, outfit, accessory, expression, direction, and animation.
- Server validates cosmetic enums/colors, sanitizes profile/chat text, keeps one logical world, applies movement bounds, and sends WebSocket heartbeat pings.
- Client network layer now handles malformed messages, stale socket callbacks, and reconnect timer cleanup.
- Extended local multiplayer smoke test for profile/appearance sync and teleport rejection.
- Username is a display handle only: there is no account registration, uniqueness guarantee, or authentication in this batch.

## 0.8.0-dev.1 — Life Simulation & Activities
- Added a data-driven crop catalog: turnip, carrot, berry and pumpkin with different growth times, seed requirements, yields and XP.
- Farming now validates planting, persists crop identity/watering progress, supports quality grades, bonus yield and crop-specific rewards.
- Added location/time/rarity-aware fishing tables for river fish, bluegill, moonfish and crystal koi.
- Added recipe definitions with atomic ingredient validation for cooking, bait, decoration and crystal tool upgrades.
- Crystal axe and pickaxe upgrades improve wood/mineral gathering yields; legacy fish item remains accepted by the soup recipe.
- Added dedicated farm and crafting panels with working seed purchases, crop selection and recipe actions.
- Save snapshots now include day, hour, weather and energy fields; old saves receive safe defaults and legacy plot crop data is normalized.

## v0.9.0-dev.1 — Home & Building Expansion
- Added four persistent home progression levels with validated upgrade costs (500 / 1,500 / 4,000 coins).
- Home upgrades expand chest storage capacity from 20 to 30, 40, then 60 item slots.
- Added home metadata (level, display name, local owner id) and backward-compatible validation/migration for existing v0.8 home saves.
- Added furniture rotation with footprint-aware collision/bounds/doorway checks, rendering, movement and persistence.
- Added upgrade and rotate actions to the existing home UI; chest UI now displays the active capacity.
- Preserved existing furniture, chest contents, furnace jobs, inventory and old `houseItems` migration behavior.
- Known incomplete: physical room expansion, house construction/placement, exterior decoration and multi-house ownership are not implemented in this development batch.

## 1.0.0-rc.1 — Core Game Release Candidate
- Added validated, data-driven shop transactions with item catalog prices, daily finite stock, quantity checks, balance checks and inventory validation; replaced the old hard-coded sell/buy shop panel.
- Added four functional daily starter quests (harvest, wood gathering, fishing and crafting), persisted progress, one-time claim rewards, and daily reset on game-day rollover.
- Added a deterministic in-game calendar: hourly progression, 7-day season rotation, daily weather selection, and rain-assisted crop growth; calendar state is saved with the character.
- Added discovered-area tracking and first-visit notification for the existing ten connected regions.
- Added core-state migration defaults so existing v0.9.0 and earlier saves load without requiring new fields.
- Fixed XP overflow handling so a large reward can correctly advance multiple levels.
- Added automated tests for quest rewards/anti-duplicate claims, economy validation, daily stock reset, state migration and calendar transitions.
- Release candidate only: full 1.0.0 stability release remains gated on browser UI/gameplay validation and the listed device/network tests.
- Preserved the exact incoming v0.9.0 ZIP as `backups/ANIMAL_TOWN_0.9.0_DEV_BATCH_SOURCE.zip` before final packaging.


## 1.3.0 — World Map & Living Zones
- Ten living regions with landmarks, exclusive resources, secrets, unlock progression, and zone-aware activities.
- Seven-step welcome story, seven side quests, and new animal NPCs.
- Save-compatible zone progress and resource respawns.


## 1.4.0 — Living Progression & Achievements
- Added 16 persistent achievements with progress tracking and one-time coin/XP rewards.
- Added an achievements panel to the game toolbar.
- Retained v1.0.0 RC daily quests, calendar, seasons, weather, shop stock refresh, and validated economy through the v1.3.0 base.
