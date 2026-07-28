"use client"

import { useEffect, useState, useCallback } from "react"
import { Calendar, Clock, List } from "lucide-react"
import type { CfContest } from "@/lib/types"

function formatDate(ts: number) {
  return new Date(ts * 1000).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function formatDuration(seconds: number) {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (h > 0) return `${h}h ${m}m`
  return `${m}m`
}

function contestTypeLabel(type: string) {
  switch (type) {
    case "CF":
      return "Codeforces"
    case "ICPC":
      return "ICPC"
    default:
      return type
  }
}

function Countdown({ startTimeSeconds }: { startTimeSeconds: number }) {
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  const diff = Math.max(0, startTimeSeconds * 1000 - now)
  const days = Math.floor(diff / 86400000)
  const hours = Math.floor((diff % 86400000) / 3600000)
  const minutes = Math.floor((diff % 3600000) / 60000)
  const seconds = Math.floor((diff % 60000) / 1000)

  const cls =
    diff < 3600000 ? "ct-countdown urgent" : diff < 86400000 ? "ct-countdown soon" : "ct-countdown"

  if (days > 0) return <span className={cls}>{days}d {hours}h {minutes}m</span>
  if (hours > 0) return <span className={cls}>{hours}h {minutes}m {seconds}s</span>
  return <span className={cls}>{minutes}m {seconds}s</span>
}

export default function ContestsPage() {
  const [upcoming, setUpcoming] = useState<CfContest[]>([])
  const [past, setPast] = useState<CfContest[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/contests")
      .then((r) => r.json())
      .then((res) => {
        if (res.data) {
          setUpcoming(res.data.upcoming)
          setPast(res.data.past)
        }
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="ct-page">
      <div className="ct-header">
        <h2>Contests</h2>
        <p>Upcoming and past Codeforces rounds</p>
      </div>

      {loading ? (
        <div className="ct-loading">
          <div className="lb-loading">
            <div className="spinner" />
            Loading contests...
          </div>
        </div>
      ) : (
        <>
          <div className="ct-section">
            <h3>
              <span className="live-dot" />
              Upcoming
            </h3>
            {upcoming.length === 0 ? (
              <div className="ct-empty">
                <Calendar />
                No upcoming contests scheduled
              </div>
            ) : (
              <div className="ct-grid">
                {upcoming.map((c, i) => (
                  <div
                    className="ct-card"
                    key={c.id}
                    style={{ animationDelay: `${i * 0.08}s` }}
                  >
                    <div className="ct-card-top">
                      <div className="ct-name">{c.name}</div>
                      <div className="ct-type">{contestTypeLabel(c.type)}</div>
                    </div>
                    <div className="ct-card-bottom">
                      <div className="ct-stat">
                        <Calendar />
                        {c.startTimeSeconds ? formatDate(c.startTimeSeconds) : "—"}
                      </div>
                      <div className="ct-stat">
                        <Clock />
                        {formatDuration(c.durationSeconds)}
                      </div>
                      {c.startTimeSeconds && (
                        <Countdown startTimeSeconds={c.startTimeSeconds} />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="ct-section">
            <h3>
              <List />
              Past Contests
            </h3>
            {past.length === 0 ? (
              <div className="ct-empty">
                <List />
                No past contests found
              </div>
            ) : (
              <div className="ct-grid">
                {past.map((c, i) => (
                  <div
                    className="ct-card"
                    key={c.id}
                    style={{ animationDelay: `${i * 0.04}s` }}
                  >
                    <div className="ct-card-top">
                      <div className="ct-past-name">{c.name}</div>
                      <div className="ct-type">{contestTypeLabel(c.type)}</div>
                    </div>
                    <div className="ct-card-bottom">
                      <div className="ct-stat">
                        <Calendar />
                        {c.startTimeSeconds ? formatDate(c.startTimeSeconds) : "—"}
                      </div>
                      <div className="ct-stat">
                        <Clock />
                        {formatDuration(c.durationSeconds)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
