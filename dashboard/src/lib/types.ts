export interface DbUser {
  discord_id: string
  cf_handle: string
}

export interface Reminder {
  contest_id: number
  type: "24h" | "1h"
}

export interface CfUser {
  handle: string
  rating?: number
  maxRating?: number
  rank?: string
  maxRank?: string
  avatar?: string
  titlePhoto?: string
}

export interface CfContest {
  id: number
  name: string
  type: string
  phase: string
  frozen: boolean
  durationSeconds: number
  startTimeSeconds?: number
  relativeTimeSeconds?: number
}

export interface RatingChange {
  contestId: number
  contestName: string
  handle: string
  rank: number
  ratingUpdateTimeSeconds: number
  oldRating: number
  newRating: number
}

export interface LeaderboardEntry {
  discord_id: string
  cf_handle: string
  rating: number
  maxRating: number
  rank: string
  maxRank: string
}
