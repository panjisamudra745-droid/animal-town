# Data and persistence

## Browser save
The client stores the local player's character, coins, inventory, XP/level, completed quest IDs, furniture list, and farm plot state in versioned `localStorage` through `src/systems/save.js`. This is per-browser/per-device and is not cloud synchronized.

## Server JSON store
`server/schema.json` documents the draft shape:
- `accounts`: reserved for future account records; registration/login are not implemented.
- `players`: reserved for persistent player profiles.
- `rooms`: transient room membership snapshot.

`data/world.json` is a development fixture, not a production database. The WebSocket server currently relays presence, movement, and public room chat; it does not persist player progression or economy.

## Production migration requirements
Use a transactional database (for example PostgreSQL) with migrations, unique username constraints, password hashing (scrypt/Argon2id), expiring sessions, ownership checks, transaction ledgers, backups, and restore tests. Never store plaintext passwords or trust client-submitted coin/inventory values.

## v1.0.0-rc.1 core state
- New optional `core` save object stores daily activity counters, claimed starter quests, daily shop stock/day and discovered zone names.
- New optional `season` string stores the current 7-day season label.
- On older saves, `normalizeCoreState()` supplies defaults from the saved game day. No existing v2 save registry or slot key is renamed or deleted.
