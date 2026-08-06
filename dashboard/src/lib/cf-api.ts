import type { CfUser, CfContest, RatingChange } from "./types"

const CF_BASE = "https://codeforces.com/api"

export async function fetchCfUsers(
  handles: string[]
): Promise<CfUser[]> {
  const res = await fetch(
    `${CF_BASE}/user.info?handles=${handles.join(";")}`,
    { next: { revalidate: 300 } }
  )
  if (!res.ok) return []
  const json = await res.json()
  if (json.status !== "OK") return []
  return json.result as CfUser[]
}

export async function fetchCfUser(handle: string): Promise<CfUser | null> {
  const users = await fetchCfUsers([handle])
  return users[0] ?? null
}

export async function fetchContests(): Promise<CfContest[]> {
  const res = await fetch(`${CF_BASE}/contest.list`, {
    next: { revalidate: 300 },
  })
  if (!res.ok) return []
  const json = await res.json()
  if (json.status !== "OK") return []
  return json.result as CfContest[]
}

export async function fetchUpcomingContests(): Promise<CfContest[]> {
  const contests = await fetchContests()
  return contests.filter((c) => c.phase === "BEFORE").slice(0, 20)
}

export async function fetchPastContests(
  limit = 50
): Promise<CfContest[]> {
  const contests = await fetchContests()
  return contests
    .filter((c) => c.phase === "FINISHED")
    .slice(0, limit)
}

export async function fetchRatingHistory(
  handle: string
): Promise<RatingChange[]> {
  const res = await fetch(
    `${CF_BASE}/user.rating?handle=${encodeURIComponent(handle)}`,
    { next: { revalidate: 300 } }
  )
  if (!res.ok) return []
  const json = await res.json()
  if (json.status !== "OK") return []
  return json.result as RatingChange[]
}
