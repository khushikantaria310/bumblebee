import LiveClock from "@/components/live-clock"
import FlyingBee from "@/components/flying-bee"

export default function Home() {
  return (
    <div className="hero">
      <LiveClock />

      <p className="we">Hey there, we are</p>

      <div className="wordmark-wrap">
        <h1 className="wordmark" id="bee-landing"><span className="wm-dark">BUMBLE</span><span className="wm-brand">BEE</span></h1>
      </div>

      <p className="tagline">
        we don&apos;t do forgettable <span className="ser">✦</span>
        <br />
        <span className="tw">Codeforces contest reminders, ratings & leaderboards</span> — right in your Discord.
      </p>

      <div className="hero-actions">
        <a href="/leaderboard" className="btn">
          View Leaderboard
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 3l5 5-5 5" />
          </svg>
        </a>
        <a href="/contests" className="btn ghost">
          Upcoming Contests
        </a>
      </div>

      <FlyingBee />
    </div>
  )
}
