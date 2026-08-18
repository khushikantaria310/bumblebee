const API = "https://codeforces.com/api";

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
      await new Promise(r => setTimeout(r, 2000 * attempt));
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

function getUpcomingContests(contests) {
  return contests.filter((c) => c.phase === "BEFORE");
}

function timeUntil(contest) {
  return contest.startTimeSeconds - Math.floor(Date.now() / 1000);
}

function needsReminder(until, type) {
  if (type === "24h") return 86400 <= until && until < 87000;
  if (type === "1h") return 3600 <= until && until < 4200;
  return false;
}

async function fetchUpcoming() {
  const contests = await fetchJson(`${API}/contest.list?gym=false`);
  return getUpcomingContests(contests);
}

async function validateHandle(handle) {
  const users = await fetchJson(`${API}/user.info?handles=${handle}`);
  return users[0];
}

async function getSolvedCount(handle) {
  const subs = await fetchJson(`${API}/user.status?handle=${handle}&from=1&count=100000`);
  const solved = new Set();
  for (const s of subs) {
    if (s.verdict === "OK") {
      solved.add(`${s.problem.contestId}-${s.problem.index}`);
    }
  }
  return solved.size;
}

async function getRating(handle) {
  const users = await fetchJson(`${API}/user.info?handles=${handle}`);
  const u = users[0];
  return {
    rating: u.rating || 0,
    maxRating: u.maxRating || 0,
    rank: u.rank || "unrated",
    maxRank: u.maxRank || "unrated",
  };
}

async function getStreak(handle) {
  const subs = await fetchJson(`${API}/user.status?handle=${handle}&from=1&count=100000`);
  const dates = new Set();
  for (const s of subs) {
    if (s.verdict === "OK") {
      dates.add(new Date(s.creationTimeSeconds * 1000).toISOString().slice(0, 10));
    }
  }
  return computeStreakFromDates(dates);
}

async function getSolvesSince(handle, days) {
  const subs = await fetchJson(`${API}/user.status?handle=${handle}&from=1&count=100000`);
  const cutoff = Math.floor(Date.now() / 1000) - days * 86400;
  const solved = new Set();
  for (const s of subs) {
    if (s.verdict === "OK" && s.creationTimeSeconds >= cutoff) {
      solved.add(`${s.problem.contestId}-${s.problem.index}`);
    }
  }
  return solved.size;
}

async function getStats(handle) {
  const [info, subs] = await Promise.all([
    fetchJson(`${API}/user.info?handles=${handle}`),
    fetchJson(`${API}/user.status?handle=${handle}&from=1&count=100000`),
  ]);
  const u = info[0];
  const now = Math.floor(Date.now() / 1000);
  const solved = new Set();
  const dates = new Set();
  const seven = new Set();
  const thirty = new Set();
  for (const s of subs) {
    if (s.verdict !== "OK") continue;
    const key = `${s.problem.contestId}-${s.problem.index}`;
    solved.add(key);
    dates.add(new Date(s.creationTimeSeconds * 1000).toISOString().slice(0, 10));
    if (s.creationTimeSeconds >= now - 7 * 86400) seven.add(key);
    if (s.creationTimeSeconds >= now - 30 * 86400) thirty.add(key);
  }
  return {
    rating: u.rating || 0,
    maxRating: u.maxRating || 0,
    rank: u.rank || "unrated",
    maxRank: u.maxRank || "unrated",
    solved: solved.size,
    solves7d: seven.size,
    solves30d: thirty.size,
    ...computeStreakFromDates(dates),
  };
}

function computeStreakFromDates(dates) {
  const sorted = [...dates].sort().reverse();
  if (sorted.length === 0) return { current: 0, longest: 0, lastActive: "Never" };

  const today = new Date().toISOString().slice(0, 10);
  const latest = sorted[0];
  const diffToday = Math.round((new Date(today) - new Date(latest)) / 86400000);
  const lastActive = diffToday === 0 ? "Today" : diffToday === 1 ? "Yesterday" : latest;

  if (diffToday > 1) return { current: 0, longest: countStreak(sorted), lastActive };

  return { current: countConsecutive(sorted), longest: countStreak(sorted), lastActive };
}

function countConsecutive(arr) {
  let count = 1;
  for (let i = 1; i < arr.length; i++) {
    const diff = Math.round((new Date(arr[i - 1]) - new Date(arr[i])) / 86400000);
    if (diff === 1) count++;
    else break;
  }
  return count;
}

function countStreak(arr) {
  let max = 1;
  let cur = 1;
  for (let i = 1; i < arr.length; i++) {
    const diff = Math.round((new Date(arr[i - 1]) - new Date(arr[i])) / 86400000);
    if (diff === 1) { cur++; max = Math.max(max, cur); }
    else cur = 1;
  }
  return max;
}

module.exports = { fetchUpcoming, timeUntil, needsReminder, validateHandle, getSolvedCount, getRating, getStreak, getSolvesSince, getStats };
