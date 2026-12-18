require("dotenv").config();
const { startServer } = require("./server");
const { startBot } = require("./bot");
const { client } = require("./bot");
const { startScheduler } = require("./scheduler");
const { startKeepAlive } = require("./keepalive");

for (const key of ["BOT_TOKEN", "SUPABASE_URL", "SUPABASE_ANON_KEY"]) {
  if (!process.env[key]) console.error(`[startup] missing required env var: ${key}`);
}
if (!process.env.GUILD_IDS && !process.env.GUILD_ID) console.error("[startup] missing required env var: GUILD_IDS");
if (!process.env.BUMBLEBEE_CHANNEL_IDS && !process.env.BUMBLEBEE_CHANNEL_ID) console.error("[startup] missing required env var: BUMBLEBEE_CHANNEL_IDS");

startServer();
startKeepAlive();
startScheduler();

startBot().catch((e) => {
  // Nothing works without the Discord gateway. Exit non-zero so the platform
  // (Render) surfaces a failed deploy/restart instead of a silent online server.
  console.error("[startup] FATAL: bot could not log in:", e.message);
  process.exit(1);
});

// Close the gateway session cleanly on deploy/restart so Discord frees the
// session immediately (avoids "invalid session" churn when the process bounces).
async function shutdown(signal) {
  console.log(`[shutdown] ${signal} received, closing gateway connection`);
  try {
    client.destroy();
  } catch {}
  process.exit(0);
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
