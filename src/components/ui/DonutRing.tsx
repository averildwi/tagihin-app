import { useEffect, useState } from 'react'

interface DonutRingProps {
  percent: number
  size?: number
  strokeWidth?: number
  label?: string
}

/**
 * Cincin progres SVG dengan animasi halus saat nilai berubah.
 */
export default function DonutRing({
  percent,
  size = 92,
  strokeWidth = 9,
  label = 'Tertagih',
}: DonutRingProps) {
  const clamped = Math.max(0, Math.min(100, percent))
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const [displayPct, setDisplayPct] = useState(0)

  useEffect(() => {
    const id = requestAnimationFrame(() => setDisplayPct(clamped))
    return () => cancelAnimationFrame(id)
  }, [clamped])

  const offset = circumference - (displayPct / 100) * circumference

  return (
    <div className="donut-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#1237d8"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 0.7s cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <div className="donut-ring-center">
        <strong>{clamped}%</strong>
        <span>{label}</span>
      </div>
    </div>
  )
}
