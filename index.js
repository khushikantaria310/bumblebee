const WEBHOOK_URL = process.env.WEBHOOK_URL;
const STATE_FILE = "state.json";
const fs = require("fs");

async function fetchContests() {
  const res = await fetch("https://codeforces.com/api/contest.list?gym=false");
  const data = await res.json();
  return data.result.filter((c) => c.phase === "BEFORE");
}

function timeUntil(contest) {
  return contest.startTimeSeconds - Math.floor(Date.now() / 1000);
}

function loadState() {
  try {
    return JSON.parse(fs.readFileSync(STATE_FILE, "utf8"));
  } catch {
    return {};
  }
}

function saveState(state) {
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
}

function needsReminder(until, type, id, state) {
  if (type === "24h" && 86400 <= until && until < 86700)
    return !state[id] || !state[id]["24h"];
  if (type === "1h" && 3600 <= until && until < 3900)
    return !state[id] || !state[id]["1h"];
  return false;
}

function buildEmbed(contest, type) {
  const color = type === "24h" ? 5814783 : 15105570;
  return {
    title: contest.name,
    url: `https://codeforces.com/contest/${contest.id}`,
    description: `Starts in ~${type === "24h" ? "24 hours" : "1 hour"}`,
    fields: [
      { name: "Start", value: `<t:${contest.startTimeSeconds}:F>`, inline: true },
      { name: "Duration", value: `${contest.durationSeconds / 3600}h`, inline: true },
    ],
    color,
    footer: { text: "Bumblebee" },
  };
}

async function sendWebhook(embed) {
  await fetch(WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ embeds: [embed] }),
  });
}

async function main() {
  try {
    console.log("Bumblebee: checking contests...");
    const state = loadState();
    const contests = await fetchContests();
    for (const c of contests) {
      const until = timeUntil(c);
      const id = String(c.id);
      for (const type of ["24h", "1h"]) {
        if (needsReminder(until, type, id, state)) {
          const embed = buildEmbed(c, type);
          await sendWebhook(embed);
          state[id] = state[id] || {};
          state[id][type] = true;
          console.log(`Sent ${type} reminder for contest #${id}`);
        }
      }
    }
    saveState(state);
    console.log("Bumblebee: done");
  } catch (e) {
    console.error("Error:", e.message);
  }
}

main();
