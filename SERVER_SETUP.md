# Server setup — Animal Town 1.2.0

## Local development
Requires Node.js 18+.

```bash
node server/server.js
```

Default port: `8080` (override with `PORT=9000 node server/server.js`).

Health check:
```bash
curl http://localhost:8080/health
```

Serve the client from the project root:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000` in two browsers. In **SOSIAL**, enter `ws://localhost:8080` and connect.

## Features in 1.2.0
- Shared open world (`animal_town_world`)
- Session resume after disconnect (~5 minutes)
- Movement speed validation
- Chat cooldown + rate limit
- Emotes
- Presence / online count
- Ping latency

## Public hosting notes
For public play you still need:
- VPS / host with open port or reverse proxy
- TLS termination (`wss://`)
- Process supervisor (systemd / pm2)
- Do **not** treat this as a finished production MMO server

There is still no full account authentication or server-authoritative inventory/economy.

## Capacity
Max 50 concurrent player sessions (admission limit). This is not a verified stress-test result.
