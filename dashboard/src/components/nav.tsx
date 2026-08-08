'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'

const links = [
  { href: '/', label: 'Home' },
  { href: '/leaderboard', label: 'Leaderboard' },
  { href: '/contests', label: 'Contests' },
]

export default function Nav() {
  const pathname = usePathname()

  return (
    <>
      <div className="ruler">
        <div className="r-logo">
          <b id="nav-bee" />
          bumblebee
        </div>
        <div className="ticks">
          <div className="ticker-track">
            {[1, 2].map((i) => (
              <span key={i} className="ticker-line">
                solve one more than yesterday ✦ one AC at a time ✦ the streak is watching ✦ submitted ≠ solved until it's accepted ✦ debugging is just problem solving with the lights on ✦
              </span>
            ))}
          </div>
        </div>
        <div className="r-zoom">
          100%
          <span className="dot" />
        </div>
      </div>

      <div className="topbar">
        <div className="nav-pill pill">
          {links.map((link) => {
            const isActive = pathname === link.href
            return (
              <Link
                key={link.href}
                href={link.href}
                className={isActive ? 'active' : ''}
                data-t={link.label}
              >
                <span className="navtxt">{link.label}</span>
              </Link>
            )
          })}
        </div>

        <a href="https://github.com/khushikantaria310/bumblebee" target="_blank" rel="noopener noreferrer" className="mail-pill pill">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
          </svg>
          <span className="gh-text">github</span>
        </a>
      </div>
    </>
  )
}
