const features = [
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
      </svg>
    ),
    title: "Real-time reminders",
    desc: "Pinged the moment a Codeforces round is announced, plus a 24h and 1h heads-up before it starts. No checking the calendar — it comes to you.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
    ),
    title: "Rating tracking",
    desc: "Pull live Codeforces rating straight into Discord. Watch the climb without opening a single tab.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
      </svg>
    ),
    title: "Streak tracker",
    desc: "Auto-tracked from your Codeforces solves — no manual /solved needed. Bumblebee keeps the count and never lets you break the chain silently.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 21h8M12 17v4M17 3H7a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1z" />
      </svg>
    ),
    title: "Leaderboards",
    desc: "Rank the server by problems solved. Good-natured bragging rights, updated automatically.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9zM13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
    ),
    title: "Solve pings",
    desc: "Every Accepted submission gets announced in the channel roughly 10 seconds after it lands — with the bot's face on it, every time.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 21h8M12 17v4M17 3H7a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1z" />
      </svg>
    ),
    title: "Weekly recap",
    desc: "Every Friday at 8 PM IST a top performer of the week is crowned — most problems solved in the past 7 days, posted automatically.",
  },
]

export default function Features() {
  return (
    <section className="features" id="features">
      <div className="fx-header">
        <h2><span className="sm-letter">w</span>hat <span className="sm-letter">b</span>umblebee does?<span style={{ color: "var(--brand-deep)", marginLeft: "4px" }}>?</span></h2>
        <p>Everything shows up where your server already talks.</p>
      </div>
      <div className="fx-grid">
        {features.map((f) => (
          <div className="fx-card" key={f.title}>
            <div className="fx-icon">{f.icon}</div>
            <div className="fx-body">
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
