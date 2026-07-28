export default function Home() {
  return (
    <div className="hero">
      <div className="clock">
        <span className="cdot" />
        LIVE &middot; 00:00:00 --
        <span className="cz">CODEFORCES</span>
      </div>

      <p className="we">Hey there, we are</p>

      <div className="wordmark-wrap">
        <h1 className="wordmark">
          <span className="bumble">BUMBLE</span><span className="mustard">BEE</span>
        </h1>
      </div>

      <div className="avail">
        <span className="dot" />
        available for projects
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
    </div>
  )
}
