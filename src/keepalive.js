// Render free web services spin down after ~15 minutes without inbound HTTP
// traffic. The bot makes only outbound connections (Discord gateway, CF API,
// Supabase), so it gets put to sleep and shows up as offline in Discord.
//
// Pinging our own public /health endpoint through Render's proxy counts as
// inbound traffic and keeps the instance awake. Render sets RENDER_EXTERNAL_URL
// automatically; you can override it with KEEPALIVE_URL. An external monitor
// (UptimeRobot) is still the most reliable option — this is a safety net.

function startKeepAlive() {
  const base = process.env.KEEPALIVE_URL || process.env.RENDER_EXTERNAL_URL;
  if (!base) {
    console.log("[keepalive] disabled (no KEEPALIVE_URL / RENDER_EXTERNAL_URL)");
    return;
  }

  const url = base.replace(/\/+$/, "") + "/health";
  const intervalMs = Number(process.env.KEEPALIVE_INTERVAL_MS || 10 * 60 * 1000);

  const ping = async () => {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
      if (!res.ok) console.warn(`[keepalive] ${url} -> HTTP ${res.status}`);
    } catch (e) {
      console.warn(`[keepalive] ping failed: ${e.message}`);
    }
  };

  // Give the HTTP server a moment to bind before the first ping.
  setTimeout(() => {
    ping();
    setInterval(ping, intervalMs).unref();
    console.log(`[keepalive] pinging ${url} every ${Math.round(intervalMs / 60000)} min`);
  }, 60000).unref();
}

module.exports = { startKeepAlive };
