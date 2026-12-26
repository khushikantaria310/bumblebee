# Bumblebee

A Discord bot for Codeforces contest reminders, ratings, statistics, and
leaderboards. The same bot can serve multiple Discord servers; configure each
server and its `#bumblebee` command/reminder channel with the comma-separated
environment variables below.

## Features

- Link Discord users to Codeforces handles.
- Check ratings, solved-problem counts, and statistics.
- View a problems-solved leaderboard.
- Get upcoming contest reminders and solve announcements.
- View public user statistics on the
  [Bumblebee dashboard](https://bumblebee-bay.vercel.app).

## Slash commands

| Command | Description |
| :--- | :--- |
| `/register` | Link your Codeforces handle using a form |
| `/unregister` | Unlink your Codeforces handle |
| `/admin-unregister @user` | Unlink a user's handle (admin only) |
| `/solved [@user]` | Show problems solved |
| `/rating` | Show Codeforces rating |
| `/leaderboard` | Show the registered users' problems-solved leaderboard |
| `/stats [@user]` | Show Codeforces statistics |
| `/contests` | Show upcoming Codeforces contests |
| `/help` | Show available commands |

Commands are restricted to the configured Bumblebee channels. When a server has
multiple apps with the same slash-command name, choose the **Bumblebee** app in
Discord's command picker.

## Run locally

Requirements: Node.js 20 or later and a Supabase project.

```sh
git clone https://github.com/khushikantaria310/bumblebee.git
cd bumblebee
npm install
cp .env.example .env
```

Fill in the required values in `.env`, then start the bot:

```sh
npm start
```

The process must stay running for the bot to remain online. Run only one
instance with a given bot token to avoid duplicate replies and scheduled posts.

## Environment variables

| Variable | Required | Description |
| :--- | :---: | :--- |
| `BOT_TOKEN` | Yes | Discord bot token |
| `SUPABASE_URL` | Yes | Supabase project URL |
| `SUPABASE_ANON_KEY` | Yes | Supabase anonymous key |
| `GUILD_IDS` | Yes | Comma-separated Discord server IDs where slash commands are registered |
| `BUMBLEBEE_CHANNEL_IDS` | Yes | Comma-separated `#bumblebee` channel IDs where commands and scheduled posts are allowed |
| `PORT` | No | Health server port (default: `10000`) |
| `WEBHOOK_URL` | No | Discord webhook used by the standalone reminder script |
| `PFP_URL` | No | Avatar URL used by webhook posts |
| `KEEPALIVE_URL` | No | Override the Render service URL used by the keepalive |

Keep the server and channel IDs in matching order. For example:

```env
GUILD_IDS=111111111111111111,222222222222222222
BUMBLEBEE_CHANNEL_IDS=333333333333333333,444444444444444444
```

The bot must be installed in each server with the `bot` and
`applications.commands` scopes. It needs permission to view and send messages
in each configured channel.

## Deploy

### Render

The repository includes a Render Blueprint in `render.yaml`. Set `BOT_TOKEN`,
`SUPABASE_URL`, and `SUPABASE_ANON_KEY` in the Render dashboard. Ensure
`GUILD_IDS` and `BUMBLEBEE_CHANNEL_IDS` contain the IDs for every server and
channel, then deploy. On startup, the bot registers slash commands in each
configured server.

Render's free web-service plan can spin down when idle, which may delay startup.
Shared-host IPs can also encounter Discord API rate limits. Check `/health` for
basic status and `/diag` for bot connection and Discord API diagnostics.

### Always-on VPS

For a continuously running bot, use a host that supports long-running Node.js
processes. See [DEPLOY.md](DEPLOY.md) for VPS setup and service instructions.

## Tech stack

- Node.js and discord.js
- Supabase for user registrations and reminder state
- Express for health and diagnostic endpoints
- node-cron for scheduled work
- Next.js dashboard
