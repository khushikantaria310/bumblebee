import { NextResponse } from "next/server"
import { getUserCount } from "@/lib/db"
import { fetchUpcomingContests } from "@/lib/cf-api"

export async function GET() {
  try {
    const [userCount, upcoming] = await Promise.all([
      getUserCount(),
      fetchUpcomingContests(),
    ])

    return NextResponse.json({
      data: {
        userCount,
        upcomingContests: upcoming.length,
      },
    })
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 }
    )
  }
}
