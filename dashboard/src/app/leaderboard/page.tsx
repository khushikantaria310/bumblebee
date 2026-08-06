"use client"

import { useEffect, useState, useMemo } from "react"
import { Search, Trophy, Medal, Award } from "lucide-react"
import type { LeaderboardEntry } from "@/lib/types"

function ratingColor(rating: number) {
  if (rating >= 2400) return "high"
  if (rating >= 1200) return "mid"
  return "low"
}

function ratingBar(rating: number) {
  const pct = Math.min((rating / 4000) * 100, 100)
  return (
    <div className="lb-rating-bar">
      <div
        className={`lb-rating-bar-fill ${ratingColor(rating)}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}

const ownerHandle = "khushikantaria310"

function rankIcon(i: number) {
  if (i === 0) return <Trophy size={20} strokeWidth={2} />
  if (i === 1) return <Medal size={20} strokeWidth={2} />
  if (i === 2) return <Award size={20} strokeWidth={2} />
  return null
}

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [query, setQuery] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/leaderboard")
      .then((r) => r.json())
      .then((res) => {
        if (res.data) setEntries(res.data)
      })
      .finally(() => setLoading(false))
  }, [])

  const filtered = useMemo(
    () =>
      entries.filter((e) =>
        e.cf_handle.toLowerCase().includes(query.toLowerCase())
      ),
    [entries, query]
  )

  return (
    <div className="page-section">
      <div className="lb-header">
        <h2>Leaderboard</h2>
        <p>Codeforces ratings across all registered users</p>
      </div>

      <div className="lb-card">
        <div className="lb-search">
          <Search />
          <input
            placeholder="Search by handle..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="lb-loading">
            <div className="spinner" />
            Loading leaderboard...
          </div>
        ) : filtered.length === 0 ? (
          <div className="lb-empty">
            <Search />
            {query
              ? `No users match "${query}"`
              : "No users registered yet"}
          </div>
        ) : (
          <div className="lb-scroll">
          <table className="lb-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Handle</th>
                <th>Rating</th>
                <th>Peak</th>
                <th>Rank</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((entry, i) => {
                const rankClass =
                  i === 0 ? "top1" : i === 1 ? "top2" : i === 2 ? "top3" : ""
                const icon = rankIcon(i)
                return (
                  <tr
                    key={entry.discord_id}
                    style={{ animationDelay: `${i * 0.06}s` }}
                  >
                    <td className={`lb-rank ${rankClass}`}>
                      <span className="lb-trophy">
                        {icon}
                        {icon ? "" : i + 1}
                      </span>
                    </td>
                    <td className="lb-handle">
                      {entry.cf_handle === ownerHandle
                        ? `${entry.cf_handle}`
                        : entry.cf_handle}
                    </td>
                    <td>
                      <div className="lb-rating-bar-wrap">
                        <span className={`lb-rating ${ratingColor(entry.rating)}`}>
                          {entry.rating || "—"}
                        </span>
                        {entry.rating ? ratingBar(entry.rating) : null}
                      </div>
                    </td>
                    <td className="lb-rating">{entry.maxRating || "—"}</td>
                    <td>
                      {entry.rank && entry.rank !== "unrated" ? (
                        <span className="lb-rank-tag">{entry.rank}</span>
                      ) : (
                        <span style={{ color: "var(--ink-faint)", fontSize: 14 }}>
                          —
                        </span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          </div>
        )}
      </div>
    </div>
  )
}
