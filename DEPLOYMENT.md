# Deployment guide — development server

## Current scope
The bundled server is a dependency-free Node.js WebSocket prototype. It supports a single logical world, public chat, presence/movement relay, and a 50-player admission cap. It is not production-hardened and should not be exposed directly to the public internet.

## Local start

Terminal 1 (project root):

```bash
python3 -m http.server 8000
```

Terminal 2 (project root):

```bash
node server/server.js
```

Open `http://localhost:8000`; connect to `ws://localhost:8080` from Social. `/health` reports the world id and active joined players.

## Public deployment prerequisites (not included/configured)

- A Linux host/VPS with a persistent process manager and firewall.
- A domain and HTTPS reverse proxy (Caddy or Nginx) that terminates TLS and proxies WebSocket upgrades to the Node process.
- Expose the client only over HTTPS and configure its server URL as `wss://your-domain.example`.
- Persistent database service, migrations, backups, restore drills, authentication, session security, monitoring, log rotation, and abuse controls.
- External network tests and a sustained 50-player load test before announcing capacity.

No hosting provider, free-tier suitability, domain, certificate, or public endpoint has been provisioned or verified. No secrets are required by the current local prototype. Do not commit production credentials to the client.
