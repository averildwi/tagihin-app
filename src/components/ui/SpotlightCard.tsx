import { useRef, type HTMLAttributes, type MouseEvent, type ReactNode } from 'react'
import './ui.css'

interface SpotlightCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  spotlightColor?: string
}

/**
 * Kartu dengan efek cahaya lembut mengikuti posisi kursor (terinspirasi dari React Bits SpotlightCard).
 */
export default function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(36, 84, 244, 0.10)',
  style,
  onMouseMove,
  ...rest
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null)

  function handleMouseMove(event: MouseEvent<HTMLDivElement>) {
    const el = ref.current
    if (el) {
      const rect = el.getBoundingClientRect()
      el.style.setProperty('--spot-x', `${event.clientX - rect.left}px`)
      el.style.setProperty('--spot-y', `${event.clientY - rect.top}px`)
      el.style.setProperty('--spot-color', spotlightColor)
    }
    onMouseMove?.(event)
  }

  return (
    <div
      ref={ref}
      className={`spotlight-card ${className}`.trim()}
      onMouseMove={handleMouseMove}
      style={style}
      {...rest}
    >
      {children}
    </div>
  )
}
