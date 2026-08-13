Bumblebee

A Discord bot for Codeforces contest reminders and user stats.

**Web Dashboard**
- View live user stats, rank distributions, and rating progressions at [bumblebee-bay.vercel.app](https://bumblebee-bay.vercel.app).

**Commands**

| Command | Description |
| :--- | :--- |
| `/register` | Link your Codeforces handle |
| `/unregister` | Unlink your Codeforces handle |
| `/admin-unregister @user` | Force unregister a user (admin only) |
| `/solved [@user]` | Show problems solved |
| `/rating` | Show your Codeforces rating |
| `/streak` | Show your solving streak |
| `/contests` | Show upcoming contests |
| `/help` | Show available commands |

**Setup**

- Clone the repository: `git clone https://github.com/khushikantaria310/bumblebee.git`
- Install dependencies: `npm install`
- Copy `.env.example` to `.env` and fill in your values
- Run the bot: `node src/index.js`

**Environment Variables**

| Variable | Description |
| :--- | :--- |
| `BOT_TOKEN` | Discord bot token |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_ANON_KEY` | Supabase anonymous key |
| `GUILD_ID` | Discord server ID |
| `BUMBLEBEE_CHANNEL_ID` | Channel for commands and reminders |
| `PORT` | Port for health server (default: 10000) |

**Deployment**

- **Dashboard:** Deployed live on Vercel at [bumblebee-bay.vercel.app](https://bumblebee-bay.vercel.app).
- **Bot:** Deploy on Render using the included `render.yaml`. Set the required environment variables in the Render dashboard. Use UptimeRobot to ping the health endpoint and prevent the free instance from sleeping.

**Tech Stack**

- **Next.js & React:** Web dashboard framework and UI components
- **Node.js:** JavaScript runtime for running the bot
- **Discord.js:** Library for interacting with the Discord API (slash commands, modals, embeds)
- **Supabase:** PostgreSQL database for storing user registrations and reminder state
- **Express:** Health check server to keep Render free tier alive with UptimeRobot pings
- **node-cron:** Scheduled task runner for contest reminders every 5 minutes
