"use client"

import { useEffect, useState } from "react"
import type { CfContest } from "@/lib/types"

function formatCountdown(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000))
  const d = Math.floor(total / 86400)
  const h = Math.floor((total % 86400) / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const hh = String(h).padStart(2, "0")
  const mm = String(m).padStart(2, "0")
  const ss = String(s).padStart(2, "0")
  return d > 0 ? `${d}d ${hh}:${mm}:${ss}` : `${hh}:${mm}:${ss}`
}

export default function LiveClock() {
  const [next, setNext] = useState<CfContest | null>(null)
  const [remaining, setRemaining] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let tick: ReturnType<typeof setInterval> | null = null

    fetch("/api/contests")
      .then((r) => r.json())
      .then((res) => {
        const upcoming = res.data?.upcoming ?? []
        if (upcoming.length > 0) {
          setNext(upcoming[0])
          setRemaining(upcoming[0].startTimeSeconds * 1000 - Date.now())
          tick = setInterval(() => {
            setRemaining(
              upcoming[0].startTimeSeconds * 1000 - Date.now()
            )
          }, 1000)
        }
      })
      .finally(() => setLoading(false))

    return () => {
      if (tick) clearInterval(tick)
    }
  }, [])

  if (loading) {
    return (
      <div className="clock">
        <span className="cdot" />
        LIVE &middot; ... --
        <span className="cz">CODEFORCES</span>
      </div>
    )
  }

  if (!next) {
    return (
      <div className="clock">
        <span className="cdot" />
        LIVE &middot; NO CONTEST SCHEDULED --
        <span className="cz">CODEFORCES</span>
      </div>
    )
  }

  return (
    <div className="clock">
      <span className="cdot" />
      {formatCountdown(remaining)} --
      <span className="cz">{next.name}</span>
    </div>
  )
}
