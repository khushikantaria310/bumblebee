import { NextResponse } from "next/server"
import { fetchRatingHistory } from "@/lib/cf-api"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const handle = searchParams.get("handle")

  if (!handle) {
    return NextResponse.json(
      { error: "Missing handle parameter" },
      { status: 400 }
    )
  }

  try {
    const data = await fetchRatingHistory(handle)
    return NextResponse.json({ data })
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch rating history" },
      { status: 500 }
    )
  }
}
