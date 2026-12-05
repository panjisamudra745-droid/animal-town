# ANIMAL TOWN 1.2.0 — Multiplayer Stability & Open-World Sync

## Fokus batch
Memperkuat multiplayer open-world agar lebih layak dipakai mabar: validasi server, reconnect, rate limit, dan UI status yang jelas.

## Server (`server/server.js`)
- Version tag 1.2.0 pada `/health`
- Session token untuk **reconnect resume** (±5 menit)
- Allowlist spesies/outfit/aksesori diselaraskan dengan katalog animal 1.1.0
- Validasi kecepatan gerak (anti-teleport kasar) dengan soft correction
- Chat cooldown 800ms + rate limit 40 msg/detik per socket
- Join throttle
- Emote broadcast (`wave`, `sit`, `jump`, `sleep`, `happy`)
- Presence update (online count) ke semua klien
- Ping/pong latency
- `who` command untuk daftar pemain online
- Heartbeat lebih ketat; session cleanup otomatis
- CORS pada `/health` untuk monitoring

## Client (`src/systems/network.js`)
- Reconnect otomatis dengan exponential backoff
- Menyimpan session token di localStorage
- Throttle move ~10 Hz
- Latency measurement
- Handler presence, emote, error, pong
- API: `connect`, `close`, `move`, `chat`, `emote`, `who`

## UI Social panel
- Status ONLINE/OFFLINE + latency + online/max
- Tombol Hubungkan / Putuskan / Daftar online
- Tombol emote cepat
- Info dunia terbuka bersama

## Yang masih prototype (bukan klaim production)
- Belum ada autentikasi akun penuh
- Inventory / koin / farming **belum** fully server-authoritative
- Belum diuji stress 50 pemain nyata di jaringan publik
- Belum TLS / wss production deploy guide lengkap

## Cara mabar lokal
Terminal 1:
```bash
node server/server.js
```
Terminal 2:
```bash
python3 -m http.server 8000
```
Buka 2 browser/tab → `http://localhost:8000` → panel **SOSIAL** → isi `ws://localhost:8080` → Hubungkan.

Untuk device lain di Wi-Fi yang sama, ganti `localhost` dengan IP mesin server.

## Kompatibilitas
- Client 1.1.0 tetap bisa join (field baru opsional)
- Spesies baru 1.1.0 diterima server
