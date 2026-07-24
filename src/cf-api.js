const API = "https://codeforces.com/api";

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`CF API error: ${res.status}`);
  const data = await res.json();
  if (data.status !== "OK") throw new Error(`CF API error: ${data.comment}`);
  return data.result;
}

function getUpcomingContests(contests) {
  return contests.filter((c) => c.phase === "BEFORE");
}

function timeUntil(contest) {
  return contest.startTimeSeconds - Math.floor(Date.now() / 1000);
}

function needsReminder(until, type) {
  if (type === "24h") return 86400 <= until && until < 86700;
  if (type === "1h") return 3600 <= until && until < 3900;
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
    contestCount: u.rating || 0 ? "available" : "N/A",
  };
}

module.exports = { fetchUpcoming, timeUntil, needsReminder, validateHandle, getSolvedCount, getRating };
