require("dotenv").config();
const { startServer } = require("./server");
const { startBot } = require("./bot");
const { client } = require("./bot");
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
