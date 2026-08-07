import { useId } from "react"

export default function BeeSprite() {
  const id = useId()
  const clipId = `abdomen-${id.replace(/[^a-zA-Z0-9]/g, "")}`
  return (
    <svg viewBox="0 0 120 100" aria-hidden="true" className="bee-sprite">
      <ellipse className="bee-wing bee-wing-back" cx="62" cy="26" rx="19" ry="8" fill="#e6f0fb" stroke="#a9c8e6" strokeWidth="1" />
      <g stroke="#221409" strokeWidth="2.6" strokeLinecap="round">
        <path d="M50 62 L44 76" />
        <path d="M63 67 L62 82" />
        <path d="M81 65 L86 78" />
      </g>
      <g>
        <ellipse cx="79" cy="59" rx="27" ry="18" fill="#2b1a0e" stroke="#1a0f06" strokeWidth="1.5" />
        <clipPath id={clipId}>
          <ellipse cx="79" cy="59" rx="27" ry="18" />
        </clipPath>
        <g clipPath={`url(#${clipId})`}>
          <rect x="62" y="40" width="8.5" height="40" rx="4" fill="#c9a227" />
          <rect x="80" y="40" width="8.5" height="40" rx="4" fill="#c9a227" />
          <rect x="98" y="40" width="8.5" height="40" rx="4" fill="#c9a227" />
        </g>
      </g>
      <path d="M104 59 L116 59" stroke="#221409" strokeWidth="5" strokeLinecap="round" />
      <circle cx="50" cy="53" r="14" fill="#221409" />
      <circle cx="31" cy="50" r="13" fill="#221409" />
      <ellipse cx="26" cy="45" rx="4.5" ry="6" fill="#ffffff" />
      <circle cx="24.5" cy="44" r="2.1" fill="#111111" />
      <g stroke="#221409" strokeWidth="2.6" strokeLinecap="round" fill="none">
        <path d="M29 38 Q20 26 15 20" />
        <path d="M35 37 Q38 24 44 18" />
      </g>
      <circle cx="15" cy="20" r="2.6" fill="#221409" />
      <circle cx="44" cy="18" r="2.6" fill="#221409" />
      <ellipse className="bee-wing bee-wing-front" cx="68" cy="22" rx="22" ry="9.5" fill="#ffffff" fillOpacity="0.45" stroke="#a9c8e6" strokeWidth="1" />
    </svg>
  )
}
