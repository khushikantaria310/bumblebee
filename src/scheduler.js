const cron = require("node-cron");
const { EmbedBuilder } = require("discord.js");
const { fetchUpcoming, timeUntil, needsReminder, getSolvesSince } = require("./cf-api");
const { isReminderSent, markReminderSent, getAllUsers } = require("./db");
const { sendReminder, client, getBumblebeeChannelIds } = require("./bot");
const { runSolveAnnouncer } = require("./announce-solves");

let scanning = false;

async function postViaBot(content) {
  const channelIds = getBumblebeeChannelIds();
  if (channelIds.length === 0) throw new Error("BUMBLEBEE_CHANNEL_IDS not set");
  if (!client.isReady()) throw new Error("bot not ready");
  for (const channelId of channelIds) {
    const channel = client.channels.cache.get(channelId);
    if (!channel) throw new Error(`channel ${channelId} not cached`);
    await channel.send({ content });
  }
}

async function pollSolves() {
  if (scanning) return;
  scanning = true;
  try {
    const announced = await runSolveAnnouncer(postViaBot);
    if (announced > 0) console.log(`[poll] announced ${announced} solve(s)`);
  } catch (e) {
    console.error("[poll] error:", e.message);
  } finally {
    scanning = false;
  }
}

async function weeklyRecap() {
  const users = await getAllUsers();
  if (users.length === 0) return;
  const rows = [];
  for (const u of users) {
    try {
      rows.push({ cf_handle: u.cf_handle, solves: await getSolvesSince(u.cf_handle, 7) });
    } catch {
      rows.push({ cf_handle: u.cf_handle, solves: 0 });
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  rows.sort((a, b) => b.solves - a.solves);

  if (!client.isReady()) return;

  for (const channelId of getBumblebeeChannelIds()) {
    const channel = client.channels.cache.get(channelId);
    if (!channel) continue;

    if (rows[0].solves > 0) {
      const topCount = rows[0].solves;
      const winners = rows.filter((r) => r.solves === topCount);
      const names = winners
        .map((r) => `**${r.cf_handle}** — ${r.solves} problem${r.solves === 1 ? "" : "s"} solved this week`)
        .join("\n");
      const embed = new EmbedBuilder()
        .setTitle("🏆 Top Performer of the Week")
        .setDescription(names)
        .setColor(5814783);
      await channel.send({ embeds: [embed] });
    } else {
      await channel.send({ content: "🏆 No activity this week — be the first to solve a problem!" });
    }
  }
  console.log("Weekly recap posted.");
}

function startScheduler() {
  cron.schedule("*/10 * * * * *", pollSolves);
  cron.schedule("30 14 * * 5", weeklyRecap);
  cron.schedule("*/5 * * * *", async () => {
    try {
      const contests = await fetchUpcoming();
      for (const c of contests) {
        const until = timeUntil(c);
        const id = c.id;
        for (const type of ["24h", "1h"]) {
          if (needsReminder(until, type)) {
            const alreadySent = await isReminderSent(id, type);
            if (!alreadySent) {
              for (const channelId of getBumblebeeChannelIds()) {
                await sendReminder(channelId, c, type);
              }
              await markReminderSent(id, type);
              console.log(`Sent ${type} reminder for contest #${id}`);
            }
          }
        }
      }
    } catch (e) {
      console.error("Scheduler error:", e.message);
    }
  });
  console.log("Scheduler started (solves every 10s, reminders every 5 min, weekly recap Fri 8pm IST)");
}

module.exports = { startScheduler };
