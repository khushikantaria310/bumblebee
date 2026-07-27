# Bumblebee

A Discord bot for Codeforces contest reminders and user stats.

## Commands

| Command | Description |
|---|---|
| `/register` | Link your Codeforces handle |
| `/unregister` | Unlink your Codeforces handle |
| `/admin-unregister @user` | Force unregister a user (admin only) |
| `/solved [@user]` | Show problems solved |
| `/rating` | Show your Codeforces rating |
| `/streak` | Show your solving streak |
| `/contests` | Show upcoming contests |
| `/help` | Show available commands |

## Setup

1. Clone the repo
2. `npm install`
3. Copy `.env.example` to `.env` and fill in your values
4. `node src/index.js`

## Environment Variables

| Variable | Description |
|---|---|
| `BOT_TOKEN` | Discord bot token |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_ANON_KEY` | Supabase anonymous key |
| `GUILD_ID` | Discord server ID |
| `BUMBLEBEE_CHANNEL_ID` | Channel for commands and reminders |
| `PORT` | Port for health server (default: 10000) |

## Deployment

Deploy on Render using the included `render.yaml`. Set the required environment variables in the Render dashboard. Use UptimeRobot to ping the health endpoint and prevent the free instance from sleeping.

## Tech Stack

Node.js, Discord.js, Supabase, Express, node-cron
