"use client"

import { useEffect, useMemo, useState } from "react"
import type { RatingChange } from "@/lib/types"

const W = 600
const H = 180
const PL = 44
const PR = 18
const PT = 18
const PB = 26
const iw = W - PL - PR
const ih = H - PT - PB

const ZONES = [1200, 1400, 1600, 1900, 2100, 2400, 2600, 3000]

function rankColor(rating: number) {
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

export default function RatingChart({ handle }: { handle: string }) {
  const [data, setData] = useState<RatingChange[] | null>(null)
  const [hover, setHover] = useState<number | null>(null)

  useEffect(() => {
    let alive = true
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

  const points = useMemo(() => {
    if (!data || data.length === 0) return []
    const tMin = data[0].ratingUpdateTimeSeconds
    const tMax = data[data.length - 1].ratingUpdateTimeSeconds
    const ts = tMax === tMin ? 86400 * 3 : tMax - tMin
    const ratings = data.map((d) => d.newRating)
    const rMin = Math.min(...ratings)
    const rMax = Math.max(...ratings)
    const rs = rMax === rMin ? 100 : rMax - rMin
    const lo = rMin - rs * 0.12
    const hi = rMax + rs * 0.12
    return data.map((d, i) => ({
      d,
      x: PL + ((d.ratingUpdateTimeSeconds - tMin) / ts) * iw,
      y: PT + (1 - (d.newRating - lo) / (hi - lo)) * ih,
      key: `${handle}-${i}`,
    }))
  }, [data, handle])

  const line = useMemo(() => {
    if (points.length < 2) return ""
    return points.map((p) => `${p.x},${p.y}`).join(" ")
  }, [points])

  const area = useMemo(() => {
    if (points.length < 2) return ""
    const last = points[points.length - 1]
    const first = points[0]
    return `${line} ${last.x},${PT + ih} ${first.x},${PT + ih}`
  }, [line, points])

  const yearTicks = useMemo(() => {
    if (points.length === 0) return []
    const tMin = points[0].d.ratingUpdateTimeSeconds
    const tMax = points[points.length - 1].d.ratingUpdateTimeSeconds
    const start = new Date(tMin * 1000)
    const end = new Date(tMax * 1000)
    const ticks: { label: string; x: number }[] = []
    for (let y = start.getFullYear(); y <= end.getFullYear(); y++) {
      const t = Date.UTC(y, 6, 1) / 1000
      if (t < tMin || t > tMax) continue
      ticks.push({
        label: String(y),
        x: PL + ((t - tMin) / (tMax - tMin)) * iw,
      })
    }
    return ticks
  }, [points])

  const zones = useMemo(() => {
    if (points.length === 0) return []
    const ratings = points.map((p) => p.d.newRating)
    const rMin = Math.min(...ratings)
    const rMax = Math.max(...ratings)
    const rs = rMax === rMin ? 100 : rMax - rMin
    const lo = rMin - rs * 0.12
    const hi = rMax + rs * 0.12
    return ZONES.filter((z) => z > lo && z < hi).map((z) => ({
      rating: z,
      y: PT + (1 - (z - lo) / (hi - lo)) * ih,
    }))
  }, [points])

  if (data === null) {
    return (
      <div className="rc-card">
        <div className="rc-loading">
          <div className="spinner" />
          Loading rating history...
        </div>
      </div>
    )
  }

  if (data.length === 0) {
    return (
      <div className="rc-card">
        <div className="rc-empty">
          <span className="rc-empty-title">{handle}</span>
          <span>
            No rated contests yet — this chart fills in after their first
            Codeforces round.
          </span>
        </div>
      </div>
    )
  }

  const current = data[data.length - 1].newRating
  const color = rankColor(current)
  const hovered = hover !== null ? points[hover] : null

  return (
    <div className="rc-card">
      <div className="rc-head">
        <span className="rc-handle">{handle}</span>
        <span className="rc-rating" style={{ color }}>
          {current}
        </span>
        <span className="rc-count">
          {data.length} contests &middot; {formatDate(data[0].ratingUpdateTimeSeconds)}
          {" → "}
          {formatDate(data[data.length - 1].ratingUpdateTimeSeconds)}
        </span>
      </div>

      <div className="rc-plot">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className="rc-svg"
        >
          <defs>
            <linearGradient id={`rc-area-${handle}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.18" />
              <stop offset="100%" stopColor={color} stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {zones.map((z) => (
            <g key={z.rating}>
              <line
                x1={PL}
                x2={W - PR}
                y1={z.y}
                y2={z.y}
                stroke="var(--line-2)"
                strokeDasharray="3 5"
                strokeWidth="1"
              />
              <text
                x={PL - 5}
                y={z.y + 3}
                textAnchor="end"
                className="rc-zone"
              >
                {z.rating}
              </text>
            </g>
          ))}

          {yearTicks.map((t) => (
            <text
              key={t.label}
              x={t.x}
              y={H - 6}
              textAnchor="middle"
              className="rc-year"
            >
              {t.label}
            </text>
          ))}

          {area && (
            <polygon points={area} fill={`url(#rc-area-${handle})`} />
          )}
          {line && (
            <polyline
              points={line}
              fill="none"
              stroke={color}
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          )}

          {points.map((p, i) => (
            <circle
              key={p.key}
              cx={p.x}
              cy={p.y}
              r={hover === i ? 5 : 3}
              fill={rankColor(p.d.newRating)}
              stroke="#fff"
              strokeWidth={hover === i ? 1.5 : 0}
              className="rc-dot"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            />
          ))}
        </svg>

        {hovered && (
          <div
            className="rc-tip"
            style={{
              left: `${(hovered.x / W) * 100}%`,
              top: `${(hovered.y / H) * 100}%`,
            }}
          >
            <span className="rc-tip-name">{hovered.d.contestName}</span>
            <span className="rc-tip-meta">
              {formatDate(hovered.d.ratingUpdateTimeSeconds)}
            </span>
            <span className="rc-tip-rating">
              {hovered.d.oldRating} → {hovered.d.newRating}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
