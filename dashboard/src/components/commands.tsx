const commands = [
  { name: "/register", desc: "Link your Codeforces handle" },
  { name: "/solved", desc: "How many problems you've solved" },
  { name: "/help", desc: "Show available commands" },
  { name: "/contests", desc: "Show upcoming Codeforces contests" },
  { name: "/rating", desc: "Show your Codeforces rating" },
  { name: "/streak", desc: "Show your solving streak" },
  { name: "/leaderboard", desc: "Rank the server by problems solved" },
  { name: "/stats", desc: "Rating, streak, solves & peak at a glance" },
  { name: "/unregister", desc: "Unlink your Codeforces handle" },
  { name: "/admin-unregister", desc: "Force unregister a user (admin only)" },
]

export default function Commands() {
  return (
    <section className="commands" id="commands">
      <div className="fx-header">
        <h2>type less, stay ranked</h2>
        <p>Ten slash commands cover everything from linking your handle to checking who&apos;s on top.</p>
      </div>
      <div className="cmd-grid">
        {commands.map((c) => (
          <div className="cmd-card" key={c.name}>
            <code>{c.name}</code>
            <p>{c.desc}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
