const cron = require("node-cron");
const { fetchUpcoming, timeUntil, needsReminder } = require("./cf-api");
const { isReminderSent, markReminderSent } = require("./db");
const { sendReminder, client } = require("./bot");
const { runSolveAnnouncer } = require("./announce-solves");

let scanning = false;

async function postViaBot(content) {
  const channelId = process.env.BUMBLEBEE_CHANNEL_ID;
  if (!channelId) throw new Error("BUMBLEBEE_CHANNEL_ID not set");
  if (!client.isReady()) throw new Error("bot not ready");
  const channel = client.channels.cache.get(channelId);
  if (!channel) throw new Error(`channel ${channelId} not cached`);
  await channel.send({ content });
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

function startScheduler() {
  cron.schedule("*/10 * * * * *", pollSolves);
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
              await sendReminder(process.env.BUMBLEBEE_CHANNEL_ID, c, type);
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
  console.log("Scheduler started (solves every 10s, reminders every 5 min)");
}

module.exports = { startScheduler };
