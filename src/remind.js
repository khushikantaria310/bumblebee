require("dotenv").config();
const { fetchUpcoming, timeUntil, needsReminder } = require("./cf-api");
const { isReminderSent, markReminderSent } = require("./db");

const WEBHOOK_URL = process.env.WEBHOOK_URL;

const TYPE_LABELS = {
  "24h": "~24 hours away",
  "1h": "~1 hour away",
};

async function sendWebhook(content) {
  if (!WEBHOOK_URL) {
    console.warn("No WEBHOOK_URL set — skipping send");
    return;
  }
  const res = await fetch(WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      content,
      username: "bumblebee",
      avatar_url: process.env.PFP_URL,
    }),
  });
  if (!res.ok) {
    throw new Error(`Webhook failed: ${res.status} ${await res.text()}`);
  }
}

function formatReminder(contest, type) {
  const lines = [
    "@everyone",
    `⏰ Codeforces Contest Reminder (${TYPE_LABELS[type]})`,
    `**${contest.name}**`,
    `https://codeforces.com/contest/${contest.id}`,
    `Starts: <t:${contest.startTimeSeconds}:F>`,
    `Duration: ${contest.durationSeconds / 3600}h`,
  ];
  return lines.join("\n");
}

async function runReminders() {
  if (!WEBHOOK_URL) {
    console.warn("WEBHOOK_URL not set — exiting without sending.");
    return 0;
  }

  const contests = await fetchUpcoming();
  let sent = 0;

  for (const c of contests) {
    const until = timeUntil(c);
    for (const type of ["24h", "1h"]) {
      if (needsReminder(until, type)) {
        const alreadySent = await isReminderSent(c.id, type);
        if (!alreadySent) {
          await sendWebhook(formatReminder(c, type));
          await markReminderSent(c.id, type);
          console.log(`Sent ${type} reminder for contest #${c.id}`);
          sent++;
        }
      }
    }
  }

  console.log(`Done. Sent ${sent} reminder(s).`);
  return sent;
}

module.exports = { runReminders };

if (require.main === module) {
  runReminders().catch((e) => {
    console.error("Reminder error:", e.message);
    process.exit(1);
  });
}
