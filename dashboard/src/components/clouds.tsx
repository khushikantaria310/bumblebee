'use client'

interface CloudData {
  id: number
  top: string
  width: number
  height: number
  opacity: number
  duration: number
  delay: number
  variant: 'a' | 'b'
}

const clouds: CloudData[] = [
  { id: 1, top: '9%', width: 440, height: 210, opacity: 0.95, duration: 70, delay: -8, variant: 'a' },
  { id: 2, top: '28%', width: 300, height: 110, opacity: 0.6, duration: 96, delay: -52, variant: 'b' },
  { id: 3, top: '44%', width: 400, height: 190, opacity: 0.82, duration: 60, delay: -30, variant: 'a' },
  { id: 4, top: '64%', width: 240, height: 118, opacity: 0.5, duration: 110, delay: -74, variant: 'b' },
  { id: 5, top: '5%', width: 320, height: 150, opacity: 0.72, duration: 80, delay: -46, variant: 'a' },
  { id: 6, top: '52%', width: 200, height: 96, opacity: 0.46, duration: 124, delay: -18, variant: 'b' },
]

function CloudA() {
  return (
    <svg viewBox="0 0 340 170" fill="none" aria-hidden="true" className="w-full h-full">
      <defs>
        <radialGradient id="ga" cx="50%" cy="34%" r="72%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="62%" stopColor="#fbfdff" />
          <stop offset="100%" stopColor="#e6f0fb" />
        </radialGradient>
        <filter id="ba" x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>
      <g filter="url(#ba)" fill="url(#ga)">
        <ellipse cx="170" cy="118" rx="128" ry="30" />
        <circle cx="100" cy="94" r="34" />
        <circle cx="156" cy="70" r="50" />
        <circle cx="214" cy="86" r="40" />
        <circle cx="262" cy="104" r="28" />
      </g>
    </svg>
  )
}

function CloudB() {
  return (
    <svg viewBox="0 0 380 140" fill="none" aria-hidden="true" className="w-full h-full">
      <defs>
        <radialGradient id="gb" cx="50%" cy="34%" r="72%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="62%" stopColor="#fbfdff" />
          <stop offset="100%" stopColor="#e6f0fb" />
        </radialGradient>
        <filter id="bb" x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>
      <g filter="url(#bb)" fill="url(#gb)">
        <ellipse cx="190" cy="98" rx="160" ry="26" />
        <circle cx="120" cy="80" r="30" />
        <circle cx="186" cy="62" r="44" />
        <circle cx="246" cy="78" r="34" />
        <circle cx="292" cy="90" r="24" />
      </g>
    </svg>
  )
}

export default function Clouds() {
  return (
    <div className="sky fixed inset-0 pointer-events-none overflow-hidden -z-10">
      {clouds.map((c) => (
        <div
          key={c.id}
          className="cloud"
          style={{
            top: c.top,
            width: c.width,
            height: c.height,
            opacity: c.opacity,
            animation: `drift ${c.duration}s linear infinite`,
            animationDelay: `${c.delay}s`,
            filter: 'drop-shadow(0 12px 18px rgba(90,140,190,.18))',
          }}
        >
          {c.variant === 'a' ? <CloudA /> : <CloudB />}
        </div>
      ))}
    </div>
  )
}
