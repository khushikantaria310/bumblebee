import { NextResponse } from "next/server"
import { getAllUsers } from "@/lib/db"
import { fetchCfUsers } from "@/lib/cf-api"
import type { LeaderboardEntry } from "@/lib/types"

export async function GET() {
  try {
    const users = await getAllUsers()
    if (users.length === 0) {
      return NextResponse.json({ data: [] })
    }

    const handles = users.map((u) => u.cf_handle)
    const cfUsers = await fetchCfUsers(handles)
    const cfMap = new Map(cfUsers.map((u) => [u.handle, u]))

    const leaderboard: LeaderboardEntry[] = users
      .map((u) => {
        const cf = cfMap.get(u.cf_handle)
        return {
          discord_id: u.discord_id,
          cf_handle: u.cf_handle,
          rating: cf?.rating ?? 0,
          maxRating: cf?.maxRating ?? 0,
          rank: cf?.rank ?? "unrated",
          maxRank: cf?.maxRank ?? "unrated",
        }
      })
      .sort((a, b) => b.rating - a.rating)

    return NextResponse.json({ data: leaderboard })
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch leaderboard" },
      { status: 500 }
    )
  }
}
