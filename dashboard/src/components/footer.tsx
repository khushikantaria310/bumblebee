'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const product = [
  { href: '/', label: 'Home' },
  { href: '/leaderboard', label: 'Leaderboard' },
  { href: '/contests', label: 'Contests' },
]

const GH = 'https://github.com/khushikantaria310/bumblebee'

const openSource = [
  { href: GH, label: 'GitHub repo' },
  { href: GH, label: 'Star the repo' },
]

const connect = [
  { href: GH, label: 'GitHub' },
  { href: '#', label: '@yourdiscord' },
  { href: 'mailto:hello@bumblebee.dev', label: 'hello@bumblebee.dev' },
]

export default function Footer() {
  const pathname = usePathname()

  return (
    <footer className="footer">
      <div className="ft-cta">
        <h2 className="ft-head">never miss a contest again</h2>
        <p className="ft-sub">
          reminders, ratings &amp; leaderboards — right in your Discord
        </p>
        <div className="ft-cta-row">
          <a href={GH} target="_blank" rel="noopener noreferrer" className="ft-btn">
            Add Bumblebee to your server
          </a>
          <div className="ft-status">
            <span className="dot" />
            bot online
          </div>
        </div>
      </div>

      <div className="ft-cols">
        <nav className="ft-col" aria-label="Product">
          <h3>Product</h3>
          <ul>
            {product.map((l) => (
              <li key={l.href + l.label}>
                <Link href={l.href} className={pathname === l.href ? 'active' : ''}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="ft-col" aria-label="Open source">
          <h3>Open source</h3>
          <ul>
            {openSource.map((l) => (
              <li key={l.label}>
                <a href={l.href} target="_blank" rel="noopener noreferrer">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="ft-col" aria-label="Connect">
          <h3>Connect</h3>
          <ul>
            {connect.map((l) => (
              <li key={l.label}>
                <a href={l.href} target="_blank" rel="noopener noreferrer">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="ft-bar">
        <div className="ft-brand">
          <img src="/bee.png" alt="" draggable={false} />
          <span>bumblebee</span>
        </div>
        <div className="ft-meta">
          <span className="ft-status2">
            <span className="dot" />
            bot online · reminders every 5 min
          </span>
          <span className="ft-copy">© 2026 · made by bumblebee, not framer</span>
        </div>
      </div>
    </footer>
  )
}
