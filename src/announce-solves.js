require("dotenv").config();
const { createClient } = require("@supabase/supabase-js");

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

const WEBHOOK_URL = process.env.WEBHOOK_URL;
const DRY_RUN = process.argv.includes("--dry-run");

const API = "https://codeforces.com/api";
const FETCH_COUNT = 100;

async function fetchJson(url, retries = 4) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    const res = await fetch(url, {
      headers: {
        "Accept": "application/json",
        "User-Agent": "bumblebee-discord-bot",
      },
    });
    const status = res.status;
    const type = res.headers.get("content-type") || "";
    const retryable =
      status === 503 || status === 429 || status === 403 ||
      status >= 500 || !type.includes("application/json");
    if (retryable && attempt < retries) {
      await new Promise((r) => setTimeout(r, 2000 * attempt));
      continue;
    }
    const data = await res.json().catch(() => {
      throw new Error(`CF API returned non-JSON (HTTP ${status})`);
    });
    if (data.status !== "OK") throw new Error(data.comment || "CF API error");
    return data.result;
  }
  throw new Error("CF API rate limited, try again later");
}

async function getAllUsers() {
  const { data, error } = await supabase.from("users").select("*");
  if (error) throw error;
  return data ?? [];
}

async function updateLastSeenSubId(discordId, subId) {
  const { error } = await supabase
    .from("users")
    .update({ last_seen_sub_id: subId })
    .eq("discord_id", discordId);
  if (error) throw error;
}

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

function formatSolve(user, submission) {
  const p = submission.problem || {};
  const rating = p.rating ? ` (rating ${p.rating})` : "";
  return `<@${user.discord_id}> has solved ${p.name || "a problem"}${rating}`;
}

async function scanUser(user, post = sendWebhook) {
  const subs = await fetchJson(
    `${API}/user.status?handle=${encodeURIComponent(user.cf_handle)}&from=1&count=${FETCH_COUNT}`
  );

  if (subs.length === 0) return 0;

  const newestId = Math.max(...subs.map((s) => s.id));
  const lastSeen = user.last_seen_sub_id ?? null;

  if (lastSeen == null) {
    await updateLastSeenSubId(user.discord_id, newestId);
    return 0;
  }

  const finalized = subs.filter((s) => s.verdict !== "TESTING");
  if (finalized.length === 0) return 0;
  const newestFinalId = Math.max(...finalized.map((s) => s.id));

  const accepted = finalized
    .filter((s) => s.id > lastSeen && s.verdict === "OK")
    .sort((a, b) => a.id - b.id);

  let announced = 0;
  for (const s of accepted) {
    const content = formatSolve(user, s);
    if (DRY_RUN) {
      console.log(`[dry-run] would post: ${content}`);
    } else {
      await post(content);
      console.log(`Posted solve: ${content}`);
    }
    announced++;
  }

  if (announced > 0) {
    await updateLastSeenSubId(user.discord_id, Math.max(newestFinalId, lastSeen));
  }

  return announced;
}

async function runSolveAnnouncer(post = sendWebhook) {
  const users = await getAllUsers();
  if (users.length === 0) {
    console.log("No registered users.");
    return 0;
  }

  let total = 0;
  for (const user of users) {
    try {
      total += await scanUser(user, post);
    } catch (e) {
      console.error(`Error scanning ${user.cf_handle}:`, e.message);
    }
    await new Promise((r) => setTimeout(r, 300));
  }

  console.log(`Done. Announced ${total} solve(s).`);
  return total;
}

module.exports = { runSolveAnnouncer, scanUser, formatSolve };

if (require.main === module) {
  runSolveAnnouncer().catch((e) => {
    console.error("Solve announcer error:", e.message);
    process.exit(1);
  });
}
