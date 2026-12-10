require("dotenv").config();
const { startServer } = require("./server");
const { startBot } = require("./bot");
const { startScheduler } = require("./scheduler");
const { startKeepAlive } = require("./keepalive");

for (const key of ["BOT_TOKEN", "SUPABASE_URL", "SUPABASE_ANON_KEY", "GUILD_ID", "BUMBLEBEE_CHANNEL_ID"]) {
  if (!process.env[key]) console.error(`[startup] missing required env var: ${key}`);
}

startServer();
startKeepAlive();
startScheduler();

startBot().catch((e) => {
  // Nothing works without the Discord gateway. Exit non-zero so the platform
  // (Render) surfaces a failed deploy/restart instead of a silent online server.
  console.error("[startup] FATAL: bot could not log in:", e.message);
  process.exit(1);
});
