const express = require("express");
const dns = require("node:dns").promises;
const tls = require("node:tls");
const { runReminders } = require("./remind");
const { isBotOnline, client, getBotStatus } = require("./bot");

function startServer() {
  const app = express();
  const port = process.env.PORT || 10000;

  app.get("/", (req, res) => res.json({ status: "ok", bot: isBotOnline() ? "online" : "offline" }));

  app.get("/health", (req, res) => {
    res.json({
      status: "ok",
      bot: isBotOnline() ? "online" : "offline",
      uptimeSeconds: Math.round(process.uptime()),
      tag: client.isReady() ? client.user.tag : null,
      time: new Date().toISOString(),
    });
  });

  // Full diagnostic: bot state plus outbound reachability to Discord.
  app.get("/diag", async (req, res) => {
    const out = { bot: getBotStatus(), uptimeSeconds: Math.round(process.uptime()), net: {} };
    for (const host of ["discord.com", "gateway.discord.gg"]) {
      out.net[host] = {
        dns: await lookup(host),
        tls443: await tlsProbe(host, 443),
      };
    }
    res.json(out);
  });

  app.get("/remind", async (req, res) => {
    try {
      const sent = await runReminders();
      res.json({ sent });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  app.listen(port, () => {
    console.log(`Health server running on port ${port}`);
  });
}

async function lookup(host) {
  try {
    const addrs = await dns.lookup(host, { all: true });
    return addrs.map((a) => a.address);
  } catch (e) {
    return `ERR ${e.code || e.message}`;
  }
}

function tlsProbe(host, port, timeoutMs = 8000) {
  return new Promise((resolve) => {
    const socket = tls.connect({ host, port, servername: host, timeout: timeoutMs });
    const done = (result) => {
      socket.removeAllListeners();
      socket.destroy();
      resolve(result);
    };
    socket.once("secureConnect", () => done("connected"));
    socket.once("timeout", () => done("timeout"));
    socket.once("error", (e) => done(`ERR ${e.code || e.message}`));
  });
}

module.exports = { startServer };
