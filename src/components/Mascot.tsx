interface MascotProps {
  className?: string
}

/** A friendly owl guide drawn as a self-contained SVG so it works offline. */
export function Mascot({ className = '' }: MascotProps) {
  return (
    <svg
      className={`mascot ${className}`}
      viewBox="0 0 200 200"
      role="img"
      aria-label="Pip the owl, your multiplication guide"
    >
      <ellipse cx="100" cy="185" rx="58" ry="7" fill="rgba(31, 42, 68, 0.12)" />

      <path
        d="M52 132c-14-4-20-15-16-27 13 0 23 8 25 21M148 132c14-4 20-15 16-27-13 0-23 8-25 21"
        fill="#F79A2B"
        stroke="#1F2A44"
        strokeWidth="4"
        strokeLinejoin="round"
      />

      <path d="M60 49 54 18l30 18M140 49l6-31-30 18" fill="#FFB53D" stroke="#1F2A44" strokeWidth="4" strokeLinejoin="round" />

      <path
        d="M100 24c39 0 65 32 65 78 0 43-26 72-65 72s-65-29-65-72c0-46 26-78 65-78Z"
        fill="#FFB53D"
        stroke="#1F2A44"
        strokeWidth="4"
      />
      <ellipse cx="100" cy="123" rx="43" ry="43" fill="#FFF0CC" />

      <circle cx="77" cy="82" r="25" fill="#FFF9ED" stroke="#1F2A44" strokeWidth="3" />
      <circle cx="123" cy="82" r="25" fill="#FFF9ED" stroke="#1F2A44" strokeWidth="3" />
      <circle cx="77" cy="82" r="9" fill="#1F2A44" />
      <circle cx="123" cy="82" r="9" fill="#1F2A44" />
      <circle cx="80" cy="79" r="3" fill="#FFFFFF" />
      <circle cx="126" cy="79" r="3" fill="#FFFFFF" />
      <path d="M102 80c-1.5-2-3.5-2-5 0" fill="none" stroke="#1F2A44" strokeWidth="3" strokeLinecap="round" />
      <path d="M52 79c0-5 2-9 5-12M148 79c0-5-2-9-5-12" fill="none" stroke="#1F2A44" strokeWidth="3" strokeLinecap="round" />

      <path
        d="m100 98 11 10-11 10-11-10Z"
        fill="#FF6B4A"
        stroke="#1F2A44"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      <g>
        <circle cx="100" cy="136" r="18" fill="#18B7A0" stroke="#1F2A44" strokeWidth="3" />
        <path d="M91 127v18M109 127l-18 18M109 127l-18 18" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M91 136h18" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
      </g>

      <path
        d="M82 165c-5 4-8 8-8 12 0 3 4 5 10 5s10-2 10-5c0-4-3-8-8-12M118 165c-5 4-8 8-8 12 0 3 4 5 10 5s10-2 10-5c0-4-3-8-8-12"
        fill="#FFC83D"
        stroke="#1F2A44"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>
  )
}
