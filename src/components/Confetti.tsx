const PIECES = [
  { left: 6, delay: 0, rotate: -24, color: '#FF6B4A', size: 10 },
  { left: 14, delay: 0.3, rotate: 40, color: '#FFC83D', size: 13 },
  { left: 24, delay: 0.1, rotate: 15, color: '#18B7A0', size: 9 },
  { left: 33, delay: 0.5, rotate: -35, color: '#8B6FF0', size: 12 },
  { left: 42, delay: 0.2, rotate: 55, color: '#FF8FB1', size: 10 },
  { left: 51, delay: 0.7, rotate: -10, color: '#FFC83D', size: 11 },
  { left: 60, delay: 0.35, rotate: 25, color: '#4CA8F5', size: 9 },
  { left: 68, delay: 0.15, rotate: -45, color: '#FF6B4A', size: 12 },
  { left: 76, delay: 0.6, rotate: 30, color: '#18B7A0', size: 10 },
  { left: 85, delay: 0.25, rotate: -18, color: '#FFC83D', size: 13 },
  { left: 93, delay: 0.45, rotate: 48, color: '#8B6FF0', size: 9 },
]

export function Confetti({ active = true }: { active?: boolean }) {
  if (!active) return null

  return (
    <div className="confetti" aria-hidden="true">
      {PIECES.map((piece, index) => (
        <span
          key={index}
          style={{
            left: `${piece.left}%`,
            width: piece.size,
            height: piece.size * 1.6,
            backgroundColor: piece.color,
            animationDelay: `${piece.delay}s`,
            transform: `rotate(${piece.rotate}deg)`,
          }}
        />
      ))}
    </div>
  )
}
