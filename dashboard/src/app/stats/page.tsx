"use client"

import { Fragment, useEffect, useState, useMemo } from "react"
import { Search, Trophy, Medal, Award, ExternalLink } from "lucide-react"
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
} from "recharts"
import RatingChart from "@/components/rating-chart"
import type { LeaderboardEntry, RatingChange } from "@/lib/types"

const RANK_COLORS: Record<string, string> = {
  newbie: "#808080",
  pupil: "#00a854",
  specialist: "#00a8a8",
  expert: "#0055ff",
  "candidate master": "#8b00ff",
  master: "#ff8c00",
  "international master": "#ff7700",
  grandmaster: "#e01b24",
}

function rankColor(rating: number) {
  if (rating >= 2400) return "high"
  if (rating >= 1200) return "mid"
  return "low"
}

function cfColor(rating: number) {
  if (rating >= 2400) return "#e01b24"
  if (rating >= 1900) return "#8b00ff"
  if (rating >= 1600) return "#0055ff"
  if (rating >= 1400) return "#00a8a8"
  if (rating >= 1200) return "#00a854"
  return "#808080"
}

function formatDate(ts: number) {
  return new Date(ts * 1000).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function ratingBar(rating: number) {
  const pct = Math.min((rating / 4000) * 100, 100)
  return (
    <div className="lb-rating-bar">
      <div
        className={`lb-rating-bar-fill ${rankColor(rating)}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}

function rankIcon(i: number) {
  if (i === 0) return <Trophy size={20} strokeWidth={2} />
  if (i === 1) return <Medal size={20} strokeWidth={2} />
  if (i === 2) return <Award size={20} strokeWidth={2} />
  return null
}

export default function StatsPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [query, setQuery] = useState("")
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<string | null>(null)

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

  const rankData = useMemo(() => {
    const map = new Map<string, { label: string; count: number; color: string }>()
    for (const e of entries) {
      const key = e.rank && e.rank !== "unrated" ? e.rank : "unrated"
      const cur = map.get(key) ?? {
        label: key,
        count: 0,
        color: RANK_COLORS[key] ?? "#808080",
      }
      cur.count++
      map.set(key, cur)
    }
    return [...map.values()].sort((a, b) => b.count - a.count)
  }, [entries])

  const ratingData = useMemo(
    () =>
      [...entries].sort((a, b) => b.rating - a.rating).map((e, i) => ({
        ...e,
        pos: i + 1,
      })),
    [entries]
  )

  return (
    <div className="page-section">
      <div className="lb-header">
        <h2>Stats</h2>
        <p>Codeforces activity across the server</p>
      </div>

      <div className="st-bento">
        <div className="st-cell st-donut-cell">
          <span className="st-cell-label">RANKS.TXT</span>
          <RankDonut data={rankData} total={entries.length} />
        </div>

        <div className="st-cell">
          <span className="st-cell-label">METRICS</span>
          <RatingBars data={ratingData} />
        </div>

        <div className="st-cell">
          <span className="st-cell-label">SPOTLIGHT</span>
          <TopPerformer entries={entries} />
        </div>

        <div className="st-cell">
          <span className="st-cell-label">HISTORY</span>
          <RatingProgression handles={entries.map((e) => e.cf_handle)} />
        </div>

        <div className="st-cell st-table-cell">
          <span className="st-cell-label">LEADERBOARD.TXT</span>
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
                    <th><Trophy size={20} strokeWidth={2} /></th>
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
                    const isExpanded = expanded === entry.discord_id
                    return (
                      <Fragment key={entry.discord_id}>
                      <tr
                        className={isExpanded ? "lb-expanded-row" : ""}
                        style={{ animationDelay: `${i * 0.06}s` }}
                      >
                        <td className={`lb-rank ${rankClass}`}>
                          <span className="lb-trophy">
                            {icon}
                            {icon ? "" : i + 1}
                          </span>
                        </td>
                        <td className="lb-handle">
                          <button
                            className="lb-handle-btn"
                            onClick={() =>
                              setExpanded(isExpanded ? null : entry.discord_id)
                            }
                            aria-expanded={isExpanded}
                          >
                            {entry.cf_handle}
                          </button>
                          <a
                            href={`https://codeforces.com/profile/${entry.cf_handle}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="lb-external"
                            aria-label={`Open ${entry.cf_handle} on Codeforces`}
                          >
                            <ExternalLink size={16} strokeWidth={2} />
                          </a>
                        </td>
                        <td>
                          <div className="lb-rating-bar-wrap">
                            <span className={`lb-rating ${rankColor(entry.rating)}`}>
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
                      {isExpanded && (
                        <tr className="lb-chart-row">
                          <td colSpan={5}>
                            <RatingChart key={entry.cf_handle} handle={entry.cf_handle} />
                          </td>
                        </tr>
                      )}
                      </Fragment>
                    )
                  })}
                </tbody>
              </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function RankDonut({
  data,
  total,
}: {
  data: { label: string; count: number; color: string }[]
  total: number
}) {
  return (
    <div className="st-donut-block">
      <div className="st-donut-title">
        <h3>Rank distribution</h3>
        <p>Registered users by Codeforces rank</p>
      </div>
      <div className="st-donut">
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={data}
              dataKey="count"
              nameKey="label"
              innerRadius={62}
              outerRadius={92}
              paddingAngle={3}
              strokeWidth={0}
            >
              {data.map((d) => (
                <Cell key={d.label} fill={d.color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
        <div className="st-donut-center">
          <strong>{total}</strong>
          <span>users</span>
        </div>
      </div>
      <div className="st-legend">
        {data.map((d) => (
          <span className="st-legend-item" key={d.label}>
            <i style={{ background: d.color }} />
            {d.label} · {d.count}
          </span>
        ))}
      </div>
    </div>
  )
}

function RatingBars({
  data,
}: {
  data: (LeaderboardEntry & { pos: number })[]
}) {
  return (
    <div className="st-card">
      <div className="st-card-head">
        <h3>Rating comparison</h3>
        <p>Current rating vs peak rating</p>
      </div>
      {data.length === 0 ? (
        <div className="lb-empty">
          <Search />
          No ratings yet
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={Math.max(120, data.length * 64)}>
          <BarChart data={data} layout="vertical" margin={{ left: 8, right: 24, top: 8 }}>
            <CartesianGrid
              horizontal={false}
              stroke="var(--line)"
              strokeDasharray="3 5"
            />
            <XAxis type="number" tick={{ fill: "var(--ink-faint)", fontSize: 13 }} />
            <YAxis
              type="category"
              dataKey="cf_handle"
              width={110}
              tick={{ fill: "var(--ink)", fontSize: 15 }}
            />
            <Tooltip
              contentStyle={{
                background: "#fff",
                border: "1px solid var(--line)",
                borderRadius: 12,
                fontSize: 14,
              }}
            />
            <Bar dataKey="maxRating" name="Peak" fill="rgba(201,162,39,0.35)" barSize={16} />
            <Bar dataKey="rating" name="Rating" radius={[0, 8, 8, 0]} barSize={16}>
              {data.map((e) => (
                <Cell key={e.cf_handle} fill={cfColor(e.rating)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}

function RatingProgression({ handles }: { handles: string[] }) {
  const [handle, setHandle] = useState(handles[0] ?? "")
  const [data, setData] = useState<RatingChange[] | null>(null)

  useEffect(() => {
    if (!handle) {
      setData(null)
      return
    }
    let alive = true
    setData(null)
    fetch(`/api/rating?handle=${encodeURIComponent(handle)}`)
      .then((r) => r.json())
      .then((res) => {
        if (alive) setData(res.data ?? [])
      })
      .catch(() => {
        if (alive) setData([])
      })
    return () => {
      alive = false
    }
  }, [handle])

  const chartData = useMemo(
    () =>
      (data ?? []).map((d) => ({
        ...d,
        date: formatDate(d.ratingUpdateTimeSeconds),
      })),
    [data]
  )

  return (
    <div className="st-card">
      <div className="st-card-head">
        <h3>Rating progression</h3>
        <p>Full rating history per handle</p>
      </div>

      <select
        className="st-select"
        value={handle}
        onChange={(e) => setHandle(e.target.value)}
      >
        {handles.length === 0 ? (
          <option value="">No users</option>
        ) : (
          handles.map((h) => (
            <option key={h} value={h}>
              {h}
            </option>
          ))
        )}
      </select>

      {chartData.length === 0 ? (
        <div className="lb-empty">
          <Search />
          {data === null
            ? "Loading..."
            : "No rated contests yet — this chart fills in after their first Codeforces round."}
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
            <CartesianGrid
              stroke="var(--line)"
              strokeDasharray="3 5"
            />
            <XAxis dataKey="date" tick={{ fill: "var(--ink-faint)", fontSize: 12 }} />
            <YAxis tick={{ fill: "var(--ink-faint)", fontSize: 13 }} domain={["auto", "auto"]} />
            <Tooltip
              contentStyle={{
                background: "#fff",
                border: "1px solid var(--line)",
                borderRadius: 12,
                fontSize: 14,
              }}
            />
            <Line
              type="monotone"
              dataKey="newRating"
              name="Rating"
              stroke={cfColor(handle ? data![data!.length - 1].newRating : 0)}
              strokeWidth={2.5}
              dot={{ r: 4, strokeWidth: 0, fill: cfColor(handle ? data![data!.length - 1].newRating : 0) }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}

function TopPerformer({ entries }: { entries: LeaderboardEntry[] }) {
  const topUser = useMemo(() => {
    if (entries.length === 0) return null
    return [...entries].sort((a, b) => b.rating - a.rating)[0]
  }, [entries])

  return (
    <div className="st-card">
      <div className="st-card-head">
        <h3>Top player of the week</h3>
        <p>Highest rated coder on the server</p>
      </div>

      {!topUser ? (
        <div className="lb-empty">
          <Search />
          No data available
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px", marginTop: "16px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px", background: "linear-gradient(135deg, rgba(201,162,39,0.12) 0%, rgba(201,162,39,0.03) 100%)", padding: "18px", borderRadius: "16px", border: "1px solid rgba(201,162,39,0.3)" }}>
            <div style={{ width: "56px", height: "56px", borderRadius: "50%", background: cfColor(topUser.rating), display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: "800", fontSize: "22px", fontFamily: "var(--mono)", flex: "none", boxShadow: "0 8px 20px rgba(0,0,0,0.12)" }}>
              {topUser.cf_handle.slice(0, 2).toUpperCase()}
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <h4 style={{ fontSize: "20px", fontFamily: "var(--display)", fontWeight: "700", color: "var(--ink)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {topUser.cf_handle}
                </h4>
                <a
                  href={`https://codeforces.com/profile/${topUser.cf_handle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lb-external"
                  aria-label={`Open ${topUser.cf_handle} on Codeforces`}
                >
                  <ExternalLink size={16} strokeWidth={2} />
                </a>
              </div>
              <p style={{ fontSize: "14px", color: "var(--brand-deep)", fontWeight: "600", textTransform: "capitalize", marginTop: "2px" }}>
                ⭐ {topUser.rank && topUser.rank !== "unrated" ? topUser.rank : "coder"}
              </p>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
            <div style={{ background: "rgba(255,255,255,0.6)", padding: "16px", borderRadius: "14px", border: "1px solid var(--line)" }}>
              <span style={{ fontSize: "12px", fontFamily: "var(--mono)", color: "var(--ink-faint)", textTransform: "uppercase" }}>Current Rating</span>
              <div style={{ fontSize: "28px", fontWeight: "800", fontFamily: "var(--mono)", color: cfColor(topUser.rating), marginTop: "4px" }}>
                {topUser.rating || "—"}
              </div>
            </div>
            <div style={{ background: "rgba(255,255,255,0.6)", padding: "16px", borderRadius: "14px", border: "1px solid var(--line)" }}>
              <span style={{ fontSize: "12px", fontFamily: "var(--mono)", color: "var(--ink-faint)", textTransform: "uppercase" }}>Peak Rating</span>
              <div style={{ fontSize: "28px", fontWeight: "800", fontFamily: "var(--mono)", color: "var(--brand-deep)", marginTop: "4px" }}>
                {topUser.maxRating || "—"}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}