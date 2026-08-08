"use client"

import { useEffect, useState } from "react"

const leftLines = [
  "one more AC before bed? just one tiny submission",
  "rating is just vibes, you know it deep down",
  "streak? absolutely unbreakable. not even close",
  "submitted ✦ now we refresh until the verdict drops",
  "debug = shame + logs + a bit of quiet crying",
  "champion of the 2-hour window, every single time",
  "MLE? more like memory lost again, huh",
  "rating is temporary, but bumble is forever",
]

const rightLines = [
  "leaving no problem unsolved, not on my watch",
  "greedy? more like greedy for that juicy rating",
  "edge cases, my old friends, we meet yet again",
  "TLE? time to touch grass and think about life",
  "surely this passes pretests, surely, right?",
  "one more try, i promise, this is the last one",
  "binary search on the vibes, trust the process",
  "the round just started. focus. focus. focus.",
]

const bottomLines = [
  "problem rating 800? easy clap, even for me",
  "the samples lied again, they always do",
  "rating +100 incoming? keep the dream alive",
  "just one WA to go before the breakthrough",
  "of course it's a graph problem, of course",
  "pretests? we trust pretests, we have to",
  "accepted ✦ bumble moment, frame it forever",
  "editorial after 3 hrs of staring, classic",
]

const topLeftLines = [
  "streak day 69? nice, absolutely legendary",
  "div2 A speedrun world record, coming soon",
  "solve rate? 100% trust me, it's all vibes",
  "upsolving is self-care, treat yourself",
  "got the idea, then the WA, then the idea again",
  "rating graph goes brrr, up up and away",
  "no cap, this is an easy 900, free points",
  "final boss: system tests, we shall prevail",
]

const lowLeftLines = [
  "watch me submit and close the lid, bold move",
  "pretest 1 passed. we move, onward we go",
  "keyboard mash = accepted? sometimes, yes",
  "CF rounds are cardio, for the heart and soul",
  "hacked? i barely know her, moving on",
  "sample matches, ship it, no questions asked",
  "one rating point at a time, slow and steady",
  "the compile was green. that's all that matters",
]

export default function FunBubble({ side = "left" }: { side?: "left" | "right" | "bottom" | "top-left" | "low-left" }) {
  const lines =
    side === "left"
      ? leftLines
      : side === "right"
        ? rightLines
        : side === "bottom"
          ? bottomLines
          : side === "top-left"
            ? topLeftLines
            : lowLeftLines
  const [i, setI] = useState(0)
  const [fade, setFade] = useState(true)

  useEffect(() => {
    const id = setInterval(() => {
      setFade(false)
      setTimeout(() => {
        setI((v) => (v + 1) % lines.length)
        setFade(true)
      }, 500)
    }, 3400)
    return () => clearInterval(id)
  }, [lines.length])

  return (
    <div className={`fun-bubble ${side}`} aria-hidden="true">
      <div className="fun-bee">
        <img src="/bee.png" alt="" draggable={false} />
      </div>
      <div className="fun-talk">
        <p className={fade ? "on" : "off"}>{lines[i]}</p>
        <span className="fun-tail" />
      </div>
    </div>
  )
}
