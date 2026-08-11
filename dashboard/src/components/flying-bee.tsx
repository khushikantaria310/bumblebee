"use client"

import { useEffect, useRef, useState } from "react"

const BEE_SIZE = 80
const NAV_SCALE = 36 / 80
const PAD = 48
const PARK_MS = 2500
const NAV_PARK_MS = 6000

type Point = { x: number; y: number }

function rand(min: number, max: number) {
  return Math.random() * (max - min) + min
}

export default function FlyingBee() {
  const beeRef = useRef<HTMLDivElement>(null)
  const [show, setShow] = useState(false)

  useEffect(() => {
    const nav = document.getElementById("nav-bee")
    const land = document.getElementById("bee-landing")
    if (!nav || !land) return

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const delay = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
    const nextFrame = () =>
      new Promise<void>((r) => requestAnimationFrame(() => r()))

    let alive = true
    let facing = 1
    let bobId: ReturnType<typeof setInterval> | null = null

    const place = (p: Point, rot: number, dur: number, ease: string, s = 1) => {
      const el = beeRef.current
      if (!el || !alive) return
      el.style.transition = dur > 0 ? `transform ${dur}ms ${ease}` : "none"
      el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) rotate(${rot}deg) scale(${s}) scaleX(${facing})`
    }

    const bob = (p: Point, s: number, amp: number) => {
      let t = 0
      bobId = setInterval(() => {
        const b = beeRef.current
        if (!b || !alive) return
        t += 0.04
        b.style.transition = "none"
        b.style.transform = `translate3d(${p.x}px, ${p.y + Math.sin(t) * amp}px, 0) rotate(0deg) scale(${s}) scaleX(${facing})`
      }, 60)
    }

    const buildPath = () => {
      const vw = window.innerWidth
      const vh = window.innerHeight
      const pts: { p: Point; smooth: boolean }[] = []

      const a = {
        x: rand(PAD, vw * 0.18),
        y: rand(vh * 0.2, vh * 0.42),
      }
      const b = {
        x: rand(vw * 0.8, vw - PAD - BEE_SIZE),
        y: rand(vh * 0.32, vh * 0.62),
      }
      const c = {
        x: rand(vw * 0.3, vw * 0.7),
        y: rand(vh * 0.16, vh * 0.34),
      }

      pts.push({ p: a, smooth: true })
      pts.push({ p: b, smooth: true })
      pts.push({ p: c, smooth: true })
      return pts
    }

    const navPos = () => {
      const r = nav.getBoundingClientRect()
      return {
        x: r.left + r.width / 2 - BEE_SIZE / 2,
        y: r.top + r.height / 2 - BEE_SIZE / 2,
      }
    }

    const landPos = () => {
      const r = land.getBoundingClientRect()
      return {
        x: r.left + r.width * 0.82 - BEE_SIZE / 2,
        y: r.top + r.height / 2 - BEE_SIZE / 2,
      }
    }

    const waitForEl = async () => {
      for (let i = 0; i < 10 && !beeRef.current; i++) await nextFrame()
    }

    const start = async () => {
      const pos0 = navPos()
      setShow(true)
      await waitForEl()
      const el = beeRef.current
      if (!el) return
      el.style.transition = "none"
      place(pos0, 0, 0, "", NAV_SCALE)
      nav.style.transition = "opacity 300ms ease"
      el.style.transition = "opacity 300ms ease"
      nav.style.opacity = "0"
      el.style.opacity = "1"
      await delay(320)
      nav.style.transition = ""
      el.style.transition = ""

      let pos = pos0

      while (alive) {
        const path = buildPath()

        for (const step of path) {
          if (!alive) return
          const target = step.p
          const dx = target.x - pos.x
          const dy = target.y - pos.y
          if (Math.abs(dx) > 3) facing = dx > 0 ? -1 : 1
          const dist = Math.hypot(dx, dy)

          if (step.smooth) {
            const dur = Math.max(600, Math.min(1500, dist / 0.9))
            place(target, rand(-3, 3), dur, "cubic-bezier(0.45, 0, 0.35, 1)")
            pos = target
            await delay(dur)
            continue
          }

          const dur = Math.max(500, Math.min(1100, dist / 0.6))

          for (let k = 1; k <= 2; k++) {
            if (!alive) return
            place(
              {
                x: pos.x + dx * (k / 3) + rand(-5, 5),
                y: pos.y + dy * (k / 3) + rand(-5, 5),
              },
              rand(-2, 2),
              180,
              "cubic-bezier(0.45, 0, 0.35, 1)"
            )
            await delay(180)
          }

          place(target, rand(-2, 2), dur, "cubic-bezier(0.4, 0, 0.3, 1)")
          pos = target
          await delay(dur)
          place({ x: pos.x, y: pos.y }, rand(-2, 2), 160, "ease-in-out")
          await delay(160)
        }

        const target = landPos()
        const dx = target.x - pos.x
        if (Math.abs(dx) > 3) facing = dx > 0 ? -1 : 1
        const apex: Point = {
          x: pos.x + dx * 0.5,
          y: Math.min(pos.y, target.y) - rand(60, 100),
        }

        place(apex, rand(-3, 3), 650, "cubic-bezier(0.45, 0, 0.35, 1)")
        await delay(650)
        place(target, 0, 850, "cubic-bezier(0.34, 1.56, 0.64, 1)")
        pos = target
        await delay(850)

        bob(target, 1, 2)
        await delay(PARK_MS)
        if (bobId) clearInterval(bobId)
        bobId = null

        const home = navPos()
        const rdx = home.x - pos.x
        if (Math.abs(rdx) > 3) facing = rdx > 0 ? -1 : 1
        const apex2: Point = {
          x: pos.x + rdx * 0.5,
          y: Math.min(pos.y, home.y) - rand(60, 90),
        }

        place(apex2, rand(-2, 2), 650, "cubic-bezier(0.45, 0, 0.35, 1)", NAV_SCALE)
        await delay(650)
        place(home, 0, 850, "cubic-bezier(0.34, 1.56, 0.64, 1)", NAV_SCALE)
        pos = home
        await delay(800)

        const h = beeRef.current
        if (h) h.style.transition = "opacity 300ms ease"
        nav.style.transition = "opacity 300ms ease"
        if (h) h.style.opacity = "0"
        nav.style.opacity = "1"
        await delay(NAV_PARK_MS)
        nav.style.opacity = "0"
        if (h) h.style.opacity = "1"
        await delay(320)
        if (h) h.style.transition = ""
        nav.style.transition = ""
      }
    }

    start()

    return () => {
      alive = false
      if (bobId) clearInterval(bobId)
      const n = document.getElementById("nav-bee")
      if (n) {
        n.style.opacity = "1"
        n.style.transition = ""
      }
    }
  }, [])

  if (!show) return null

  return (
    <div className="flying-bee-layer" aria-hidden="true">
      <div ref={beeRef} className="flying-bee">
        <img src="/bee.png" alt="" draggable={false} />
      </div>
    </div>
  )
}
