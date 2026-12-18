const {
  Client, GatewayIntentBits, REST, Routes, EmbedBuilder, MessageFlags,
  ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder
} = require("discord.js");

const { handleRegisterModal } = require("./commands/register");
const { handleSolved } = require("./commands/solved");
const { handleRating } = require("./commands/rating");
const { handleUnregister } = require("./commands/unregister");
const { handleAdminUnregister } = require("./commands/admin-unregister");
const { handleLeaderboard } = require("./commands/leaderboard");
const { handleStats } = require("./commands/stats");

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages],
});

const COMMANDS = [
  {
    name: "register",
    description: "Link your Codeforces handle",
  },
  {
    name: "solved",
    description: "How many problems you've solved",
    options: [{
      name: "user",
      description: "Mention a user to check",
      type: 6,
      required: false,
    }],
  },
  {
    name: "help",
    description: "Show available commands",
  },
  {
    name: "contests",
    description: "Show upcoming Codeforces contests",
  },
  {
    name: "rating",
    description: "Show your Codeforces rating",
  },
  {
    name: "leaderboard",
    description: "Show problems-solved leaderboard",
  },
  {
    name: "stats",
    description: "Show your Codeforces stats",
    options: [{
      name: "user",
      description: "Mention a user to check",
      type: 6,
      required: false,
    }],
  },
  {
    name: "unregister",
    description: "Unlink your Codeforces handle",
  },
  {
    name: "admin-unregister",
    description: "Force unregister a user (admin only)",
    options: [{
      name: "user",
      description: "User to unregister",
      type: 6,
      required: true,
    }],
  },
];

function parseIds(multiKey, singleKey) {
  return (process.env[multiKey] || process.env[singleKey] || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

const GUILD_IDS = parseIds("GUILD_IDS", "GUILD_ID");
const BUMBLEBEE_CHANNEL_IDS = parseIds("BUMBLEBEE_CHANNEL_IDS", "BUMBLEBEE_CHANNEL_ID");
if (BUMBLEBEE_CHANNEL_IDS.length === 0) {
  console.warn("BUMBLEBEE_CHANNEL_IDS not set — bot will refuse commands in all channels");
}

function isBumblebeeChannel(channelId) {
  return BUMBLEBEE_CHANNEL_IDS.includes(channelId);
}

function getBumblebeeChannelIds() {
  return BUMBLEBEE_CHANNEL_IDS;
}

let botReady = false;

// Diagnostics + watchdog state. discord.js has no timeout on the initial
// gateway handshake, so a stalled TCP/TLS connect leaves the bot "offline"
// forever with nothing in the logs — exactly what happened on 2026-12-10.
const botState = {
  loginAttempts: 0,
  lastLoginError: null,
  lastReadyAt: null,
  watchdogReconnects: 0,
};

const FIRST_ATTEMPT_GRACE_MS = 120_000; // let the first login have 2 minutes
const WATCHDOG_RETRY_MS = 180_000;      // then force a reconnect every 3 minutes

async function startBot() {
  const token = process.env.BOT_TOKEN;
  if (!token) {
    console.warn("No BOT_TOKEN set — bot not started");
    return;
  }

  client.on("clientReady", async () => {
    console.log(`Logged in as ${client.user.tag}`);
    botState.lastReadyAt = new Date().toISOString();
    // The gateway is ready to receive interactions as soon as clientReady
    // fires. Do not hold this flag until command registration finishes:
    // Discord can deliver an interaction during a slow/rate-limited REST
    // registration request, and it must be acknowledged within three seconds.
    botReady = true;
    console.log("Bot ready for interactions");

    try {
      await new Promise(r => setTimeout(r, 2000));
      await registerCommands(token, client.user.id);
    } catch (e) {
      console.error("Startup error:", e.message);
    }
  });

  client.on("shardDisconnect", (event, id) => {
    botReady = false;
    console.warn(`[bot] shard ${id} disconnected (code ${event?.code}); gateway will auto-reconnect`);
  });
  client.on("shardReconnect", (id) => console.log(`[bot] shard ${id} reconnected`));
  client.on("shardError", (e, id) => console.error(`[bot] shard ${id} error: ${e.message}`));

  client.on("interactionCreate", async (interaction) => {
    try {
      if (!botReady) {
        if (interaction.isCommand()) {
          return interaction.reply({ content: "Bot is still starting up... try again in a few seconds.", flags: MessageFlags.Ephemeral }).catch(() => {});
        }
        return;
      }

      if (interaction.isModalSubmit()) {
        if (interaction.customId === "register_modal") {
          return await handleRegisterModal(interaction);
        }
        return;
      }

      if (!interaction.isCommand()) return;

      if (!isBumblebeeChannel(interaction.channelId)) {
        const content = BUMBLEBEE_CHANNEL_IDS.length
          ? `Commands only work in ${BUMBLEBEE_CHANNEL_IDS.map((id) => `<#${id}>`).join(" and ")}`
          : "Bot not configured yet — tell an admin to set BUMBLEBEE_CHANNEL_IDS.";
        return interaction.reply({ content, flags: MessageFlags.Ephemeral }).catch(() => {});
      }

      switch (interaction.commandName) {
        case "register":
          const modal = new ModalBuilder()
            .setCustomId("register_modal")
            .setTitle("Register Codeforces Handle")
            .addComponents(
              new ActionRowBuilder().addComponents(
                new TextInputBuilder()
                  .setCustomId("handle")
                  .setLabel("Codeforces Handle")
                  .setStyle(TextInputStyle.Short)
                  .setPlaceholder("Enter your Codeforces handle")
                  .setRequired(true)
              )
            );
          return interaction.showModal(modal).catch(() => {
            interaction.reply({ content: "Could not open modal. Try again.", flags: MessageFlags.Ephemeral }).catch(() => {});
          });

        case "solved":
          return await handleSolved(interaction);
        case "rating":
          return await handleRating(interaction);
        case "leaderboard":
          return await handleLeaderboard(interaction);
        case "stats":
          return await handleStats(interaction);
        case "unregister":
          return await handleUnregister(interaction);
        case "admin-unregister":
          return await handleAdminUnregister(interaction);
        case "contests":
          return await handleContests(interaction);
        case "help":
          const embed = new EmbedBuilder()
            .setTitle("Bumblebee Commands")
            .setDescription(
              "`/register` — Link your Codeforces handle (opens a form)\n" +
              "`/unregister` — Unlink your Codeforces handle\n" +
              "`/admin-unregister @user` — Force unregister a user (admin only)\n" +
              "`/solved [@user]` — Show problems solved\n" +
              "`/rating` — Show your Codeforces rating\n" +
              "`/leaderboard` — Show problems-solved leaderboard\n" +
              "`/stats` — Show your Codeforces stats\n" +
              "`/contests` — Show upcoming contests\n" +
              "`/help` — This message"
            )
            .setColor(5814783);
          return await interaction.reply({ embeds: [embed] });

        default:
          return interaction.reply({
            content: "That command is no longer available.",
            flags: MessageFlags.Ephemeral,
          }).catch(() => {});
      }
    } catch (e) {
      if (e.code === 10062 || e.rawError?.code === 10062) return;
      console.error("Interaction error:", e.message);
      // Every interaction must be acknowledged, even when a command's
      // database/API call fails before its own error handler runs.
      try {
        if (interaction.isRepliable() && !interaction.replied && !interaction.deferred) {
          await interaction.reply({
            content: "Something went wrong while processing that command. Please try again.",
            flags: MessageFlags.Ephemeral,
          });
        } else if (interaction.isRepliable() && interaction.deferred) {
          await interaction.editReply("Something went wrong while processing that command. Please try again.");
        }
      } catch (replyError) {
        if (replyError.code !== 10062 && replyError.rawError?.code !== 10062) {
          console.error("Interaction error reply failed:", replyError.message);
        }
      }
    }
  });

  client.on("error", (e) => console.error("[bot] client error:", e.message));
  client.on("warn", (msg) => console.warn("[bot] warn:", msg));

  if (GUILD_IDS.length === 0) {
    console.error("[bot] GUILD_IDS is not set — slash commands will NOT be registered");
  }

  // Start the watchdog BEFORE the blocking login await — if login never
  // settles, control never comes back here.
  startWatchdog(token);

  await waitForDiscordApi(token);
  await loginWithRetry(token);
}

// If we are still not connected after a grace period, tear the client down and
// log in again. This recovers from a hung WebSocket connect without needing a
// manual restart on the hosting platform.
// Discord rate-limits per IP, and Render's Singapore egress is shared. A global
// 429 makes discord.js wait for `retry-after` silently — the login promise then
// hangs and the bot sits offline with no error in the logs. Probe first, and
// back off for exactly as long as Discord asks instead of retrying blindly.
const DISCORD_API = "https://discord.com/api/v10";

async function probeDiscordApi(token) {
  try {
    const res = await fetch(`${DISCORD_API}/gateway/bot`, {
      headers: {
        Authorization: `Bot ${token}`,
        "User-Agent": "DiscordBot (https://github.com/khushikantaria310/bumblebee, 2.0.0)",
      },
      signal: AbortSignal.timeout(15000),
    });
    if (res.ok) return { ok: true };

    const body = await res.json().catch(() => ({}));
    const header = Number(res.headers.get("retry-after"));
    const retryAfter = Number(body.retry_after) || header || 60;
    return {
      ok: false,
      retryAfter,
      reason: res.status === 429
        ? `Discord global rate limit (retry-after ${retryAfter}s)`
        : `Discord API HTTP ${res.status}`,
    };
  } catch (e) {
    return { ok: false, retryAfter: 60, reason: `Discord API unreachable: ${e.message}` };
  }
}

async function waitForDiscordApi(token, maxAttempts = 40) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const probe = await probeDiscordApi(token);
    if (probe.ok) {
      if (attempt > 1) console.log("[bot] Discord API reachable again, continuing");
      return true;
    }
    const waitMs = Math.min(Math.max(probe.retryAfter, 15), 1800) * 1000 + 5000;
    console.warn(`[bot] ${probe.reason}; waiting ${Math.round(waitMs / 1000)}s before login`);
    await new Promise(r => setTimeout(r, waitMs));
  }
  return false;
}

function startWatchdog(token) {
  const startedAt = Date.now();
  let lastAttemptAt = 0;
  let cooldownUntil = 0;

  setInterval(async () => {
    if (client.isReady()) return;

    const now = Date.now();
    const alive = now - startedAt;
    if (alive < FIRST_ATTEMPT_GRACE_MS) return;
    if (now < cooldownUntil) return;
    if (now - lastAttemptAt < WATCHDOG_RETRY_MS) return;

    const probe = await probeDiscordApi(token);
    if (!probe.ok) {
      // Never fight a rate limit: wait exactly as long as Discord asks.
      const waitMs = Math.min(Math.max(probe.retryAfter, 30), 1800) * 1000;
      cooldownUntil = Date.now() + waitMs;
      console.warn(`[watchdog] ${probe.reason}; deferring reconnect for ${Math.round(waitMs / 1000)}s`);
      return;
    }

    lastAttemptAt = now;
    botState.watchdogReconnects++;

    console.warn(
      `[watchdog] still offline after ${Math.round(alive / 1000)}s ` +
      `(ws status ${client.ws?.status}); forcing reconnect #${botState.watchdogReconnects}`
    );

    try {
      client.destroy();
    } catch (e) {
      console.error(`[watchdog] destroy failed: ${e.message}`);
    }

    setTimeout(() => {
      client.login(token).catch((e) => {
        botState.lastLoginError = e.message;
        console.error(`[watchdog] reconnect failed: ${e.message}`);
      });
    }, 2000);
  }, 30_000).unref();
}

// Discord/Render can fail a login on a cold start or a network blip. Retry a
// few times with backoff instead of dying silently (which shows up in Discord
// as the bot simply being offline).
async function loginWithRetry(token, attempts = 5) {
  for (let i = 1; i <= attempts; i++) {
    try {
      botState.loginAttempts++;
      await client.login(token);
      return;
    } catch (e) {
      botState.lastLoginError = e.message;
      console.error(`[bot] login failed (attempt ${i}/${attempts}): ${e.message}`);
      if (i === attempts) throw e;
      const wait = Math.min(5000 * i, 30000);
      console.warn(`[bot] retrying login in ${wait / 1000}s`);
      await new Promise(r => setTimeout(r, wait));
    }
  }
}

function isBotOnline() {
  return botReady && client.isReady();
}

function getBotStatus() {
  return {
    online: isBotOnline(),
    ready: client.isReady(),
    tag: client.isReady() ? client.user.tag : null,
    wsStatus: client.ws?.status ?? null,
    loginAttempts: botState.loginAttempts,
    lastLoginError: botState.lastLoginError,
    lastReadyAt: botState.lastReadyAt,
    watchdogReconnects: botState.watchdogReconnects,
  };
}

async function registerCommands(token, clientId) {
  const rest = new REST({ version: "10" }).setToken(token);
  for (const guildId of GUILD_IDS) {
    try {
      await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body: COMMANDS });
      console.log(`Slash commands registered for guild ${guildId}`);
    } catch (e) {
      console.error(`Failed to register commands for guild ${guildId}:`, e.message);
    }
  }
}

async function sendReminder(channelId, contest, type) {
  const channel = client.channels.cache.get(channelId);
  if (!channel) return;

  const color = type === "24h" ? 5814783 : 15105570;
  const embed = new EmbedBuilder()
    .setTitle(contest.name)
    .setURL(`https://codeforces.com/contest/${contest.id}`)
    .setDescription(`Starts in ~${type === "24h" ? "24 hours" : "1 hour"}`)
    .addFields(
      { name: "Start", value: `<t:${contest.startTimeSeconds}:F>`, inline: true },
      { name: "Duration", value: `${contest.durationSeconds / 3600}h`, inline: true },
    )
    .setColor(color)
    .setFooter({ text: "Bumblebee" });

  await channel.send({ content: "@everyone", embeds: [embed] });
}

async function handleContests(interaction) {
  const { fetchUpcoming } = require("./cf-api");
  await interaction.deferReply();

  try {
    const contests = await fetchUpcoming();
    if (contests.length === 0) {
      return interaction.editReply("No upcoming contests at the moment.");
    }

    const desc = contests.slice(0, 10).map((c) => {
      const t = `<t:${c.startTimeSeconds}:F>`;
      const d = `${c.durationSeconds / 3600}h`;
      return `**${c.name}**\n🕐 ${t} · ⏱ ${d}`;
    }).join("\n\n");

    const embed = new EmbedBuilder()
      .setTitle("📅 Upcoming Contests")
      .setDescription(desc)
      .setColor(5814783);

    await interaction.editReply({ embeds: [embed] });
  } catch {
    await interaction.editReply("Error fetching contests from Codeforces.");
  }
}

module.exports = { startBot, sendReminder, client, isBotOnline, getBotStatus, getBumblebeeChannelIds };
