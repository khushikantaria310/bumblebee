"use client"

import { useEffect, useRef, useState } from "react"

const BEE_SIZE = 60
const NAV_SCALE = 26 / 60
const PAD = 48
const PARK_MS = 14000
const NAV_PARK_MS = 9000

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
        t += 0.07
        b.style.transition = "none"
        b.style.transform = `translate3d(${p.x}px, ${p.y + Math.sin(t) * amp}px, 0) rotate(0deg) scale(${s}) scaleX(${facing})`
      }, 40)
    }

    const buildPath = () => {
      const vw = window.innerWidth
      const vh = window.innerHeight
      const pts: { p: Point; smooth: boolean }[] = []

      for (let l = 0; l < 2; l++) {
        const cx = rand(vw * 0.22, vw * 0.78)
        const cy = rand(vh * 0.14, vh * 0.55)
        const rx = rand(vw * 0.17, vw * 0.26)
        const ry = rx * 0.62
        const dir = Math.random() < 0.5 ? 1 : -1
        const startA = rand(0, Math.PI * 2)
        const steps = 14
        for (let k = 1; k <= steps; k++) {
          const a = startA + dir * (k / steps) * Math.PI * 2
          pts.push({ p: { x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry }, smooth: true })
        }
      }

      const count = 5
      for (let i = 0; i < count; i++) {
        pts.push({ p: { x: rand(PAD, vw - PAD - BEE_SIZE), y: rand(PAD, vh - 120) }, smooth: false })
      }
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
            const dur = Math.max(150, Math.min(280, dist / 2.2))
            place(target, rand(-6, 6), dur, "cubic-bezier(0.45, 0, 0.55, 1)")
            pos = target
            await delay(dur)
            continue
          }

          const dur = Math.max(240, Math.min(680, dist / rand(0.55, 0.85)))

          for (let k = 1; k <= 2; k++) {
            if (!alive) return
            place(
              {
                x: pos.x + dx * (k / 3) + rand(-28, 28),
                y: pos.y + dy * (k / 3) + rand(-24, 24),
              },
              rand(-16, 16),
              80,
              "cubic-bezier(0.45, 0, 0.55, 1)"
            )
            await delay(80)
          }

          place(target, rand(-14, 14), dur, "cubic-bezier(0.4, 0, 0.6, 1)")
          pos = target
          await delay(dur)
          place({ x: pos.x, y: pos.y }, rand(-6, 6), 130, "ease-in-out")
          await delay(130)
        }

        const target = landPos()
        const dx = target.x - pos.x
        if (Math.abs(dx) > 3) facing = dx > 0 ? -1 : 1
        const apex: Point = {
          x: pos.x + dx * 0.5,
          y: Math.min(pos.y, target.y) - rand(70, 130),
        }

        place(apex, rand(-12, 12), 430, "cubic-bezier(0.45, 0, 0.55, 1)")
        await delay(430)
        place(target, 0, 600, "cubic-bezier(0.34, 1.56, 0.64, 1)")
        pos = target
        await delay(600)

        bob(target, 1, 3)
        await delay(PARK_MS)
        if (bobId) clearInterval(bobId)
        bobId = null

        const home = navPos()
        const rdx = home.x - pos.x
        if (Math.abs(rdx) > 3) facing = rdx > 0 ? -1 : 1
        const apex2: Point = {
          x: pos.x + rdx * 0.5,
          y: Math.min(pos.y, home.y) - rand(70, 120),
        }

        place(apex2, rand(-10, 10), 420, "cubic-bezier(0.45, 0, 0.55, 1)", NAV_SCALE)
        await delay(420)
        place(home, 0, 620, "cubic-bezier(0.34, 1.56, 0.64, 1)", NAV_SCALE)
        pos = home
        await delay(620)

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
