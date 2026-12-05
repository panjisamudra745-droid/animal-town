# ANIMAL TOWN 1.3.0 — WORLD MAP & LIVING ZONES

Built on the uploaded 1.2.0 Multiplayer Stability source.

## World
- Kept all ten connected zones and added data-driven zone landmarks, resource nodes, and discoverable caches.
- Added distinctive biome tile accents, regional landmark silhouettes, bridge details, and deep-water collision.
- Added explicit zone entry gates and save-backed unlock progress.

## Regional gameplay
- Added zone-exclusive materials for all ten regions and catalog entries for every node drop.
- Added regional fishing species for Sunset Beach and Snow Valley.
- Added Corn as a Green Farm crop.
- Added regional crafting recipes: Forest Lantern and Flower Crown; added Meadow Tea cooking.
- Added resource respawn timers and save/load state for resource nodes.

## Quests and NPCs
- Added a seven-step welcome story involving Bibi, Momo, Luna, Piko, Toto, and Coco.
- Added seven side quests with progress tracking and single-claim rewards.
- Added a secret-map side quest that awards the Secret Island key.
- Added animal NPCs Nori (Snow Valley), Milo (Crystal Cave), and Koa (Secret Island); no human characters.
- Added quest-aware NPC guidance and a scrollable World Map panel.

## Save compatibility
- Added `zoneProgress`, `zoneUnlocks`, `questLog`, `zoneSecretsFound`, and resource node cooldown state.
- Old saves default to the four starter zones and preserve existing player slots, inventory, plots, home, and core progress.

## Multiplayer
- Kept the 1.2.0 shared-world server and 50-player admission cap.
- Improved movement validation feedback when a client attempts an excessive movement jump.
- No public hosting or sustained 50-player load test is claimed.
