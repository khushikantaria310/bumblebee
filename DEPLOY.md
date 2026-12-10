# Deploying bumblebee on a dedicated-IP host

## Why

On Render's free tier the bot shares an outbound IP with every other free service
in that region. Discord rate-limits those IPs globally:

```
HTTP 429 {"message":"You are being blocked from accessing our API temporarily
due to exceeding global rate limits"}   retry-after: ~1500-3500s
```

Symptoms: the bot appears offline, or shows online but ignores slash commands for
~1 hour at a time. Restarting does not help — a fresh process hits the same IP
ban. A small VPS has its own IPv4, so this stops happening. It also never sleeps,
so `src/keepalive.js` and the GitHub ping become unnecessary.

You need: a Linux VM (Ubuntu 22.04/24.04) with a public IPv4, ~512 MB RAM is
plenty, and outbound access to `discord.com`, `gateway.discord.gg`,
`codeforces.com`, your Supabase URL.

## Provider options

| Provider | Cost | Notes |
| :--- | :--- | :--- |
| Azure for Students | **$0** — 750 free VM h/mo + $100 credit, **no card** | Needs student verification. `Standard_B2ats_v2` is in the free 750-hour tier, so a 24/7 bot costs nothing for 12 months. See [deploy/azure.md](deploy/azure.md). |
| Oracle Cloud **Always Free** | $0 | Ampere A1 (1 OCPU / 6 GB) or Micro AMD. Signup asks for a card, but the free tier is not charged. |
| Hetzner Cloud **CX22** | ~€3.79/mo | Simplest reliable choice, EU regions. |
| DigitalOcean / Vultr | $4–6/mo | Any 512 MB–1 GB droplet works. |

Avoid "free" hosts that share egress IPs — you would land back in the same
situation.

## 1. Prepare the VM

SSH in, then install Node 22 and git:

```bash
sudo apt update && sudo apt install -y git curl
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
node -v   # v22.x
```

Create a service user and copy the project:

```bash
sudo useradd --system --create-home --shell /usr/sbin/nologin bumblebee
sudo mkdir -p /opt/bumblebee && sudo chown bumblebee:bumblebee /opt/bumblebee

# from your laptop, in the repo root:
#   rsync -av --exclude node_modules --exclude dashboard --exclude .git \
#     . user@SERVER:/tmp/bumblebee/
#   scp .env user@SERVER:/tmp/bumblebee/.env
sudo cp -r /tmp/bumblebee/. /opt/bumblebee/
sudo chown -R bumblebee:bumblebee /opt/bumblebee
sudo chmod 600 /opt/bumblebee/.env
```

Install dependencies as the service user:

```bash
cd /opt/bumblebee
sudo -u bumblebee npm install --omit=dev
```

Smoke test — it must print `Logged in as bumblebee#5366` within a few seconds:

```bash
sudo -u bumblebee node src/index.js
# Ctrl-C once connected
```

If it prints `[bot] Discord global rate limit ...; waiting Ns before login`,
that host's IP is also limited — pick a provider whose IP is clean.

## 2. Run it as a service

```bash
sudo cp /opt/bumblebee/deploy/bumblebee.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now bumblebee
sudo systemctl status bumblebee --no-pager
journalctl -u bumblebee -f
```

Verify the health endpoint locally:

```bash
curl -s localhost:10000/health
# {"status":"ok","bot":"online","uptimeSeconds":12,"tag":"bumblebee#5366",...}
curl -s localhost:10000/diag
# "bot": { "online": true ... }, "discord": { "gateway": { "status": 200 } }
```

You do **not** need to open port 10000 to the internet: the bot never sleeps on a
VPS, so no external keep-alive is required. Keep the firewall to SSH only:

```bash
sudo ufw allow 22/tcp && sudo ufw enable
```

## 3. Docker alternative

Instead of step 1's Node install, on any host with Docker:

```bash
cd /opt/bumblebee
sudo docker build -t bumblebee .
sudo docker run -d --name bumblebee --restart=always \
  --env-file /opt/bumblebee/.env -p 127.0.0.1:10000:10000 bumblebee
sudo docker logs -f bumblebee
```

The image includes a `HEALTHCHECK` that fails when the bot itself is offline.

## 4. Cut over from Render

Order matters — two processes logged in with the same token will kick each other
off the gateway:

1. Confirm the VPS instance is green (`/health` → `"bot":"online"`).
2. Stop the Render service: Dashboard → bumblebee → **Settings → Suspend** (or
   delete it once you are confident).
3. Delete `.github/workflows/keepalive.yml` — it pings the Render URL and will go
   red forever once Render is suspended. Render's spin-down no longer applies.

## 5. Deploying updates

```bash
cd /opt/bumblebee
sudo -u bumblebee git pull        # or rsync the changed files
sudo -u bumblebee npm install --omit=dev
sudo systemctl restart bumblebee
```

## Troubleshooting

| Symptom | Check |
| :--- | :--- |
| `[bot] Discord API unreachable` | `curl -s localhost:10000/diag` → `net` section (DNS/TLS) |
| `429 global rate limit` | Host IP is shared/banned. Move to another provider/IP. |
| `[watchdog] forcing reconnect` every 3 min | Gateway blocked; check `diag.net` and provider firewall (outbound 443) |
| `[startup] missing required env var: X` | `/opt/bumblebee/.env` missing a key, or not readable by the `bumblebee` user |
| Commands say "Bot is still starting up..." | `diag.bot.ready` is false — login has not completed yet |
