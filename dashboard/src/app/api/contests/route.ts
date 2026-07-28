import { NextResponse } from "next/server"
import { fetchUpcomingContests, fetchPastContests } from "@/lib/cf-api"

export async function GET() {
  try {
    const [upcoming, past] = await Promise.all([
      fetchUpcomingContests(),
      fetchPastContests(50),
    ])

    return NextResponse.json({
      data: {
        upcoming,
        past,
      },
    })
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch contests" },
      { status: 500 }
    )
  }
}
