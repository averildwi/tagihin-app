import { useEffect, useRef, useState } from 'react'

interface CountUpProps {
  to: number
  durationMs?: number
  suffix?: string
  prefix?: string
}

/**
 * Angka beranimasi halus saat masuk ke viewport (terinspirasi dari React Bits CountUp).
 */
export default function CountUp({ to, durationMs = 700, suffix = '', prefix = '' }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const [value, setValue] = useState(0)
  const startedRef = useRef(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) {
      setValue(to)
      return
    }

    const start = () => {
      if (startedRef.current) return
      startedRef.current = true
      const begin = performance.now()
      const tick = (now: number) => {
        const t = Math.min(1, (now - begin) / durationMs)
        const eased = 1 - Math.pow(1 - t, 3)
        setValue(Math.round(eased * to))
        if (t < 1) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    }

    if (typeof IntersectionObserver === 'undefined') {
      start()
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          start()
          observer.disconnect()
        }
      },
      { threshold: 0.2 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [to, durationMs])

  return (
    <span ref={ref}>
      {prefix}
      {value}
      {suffix}
    </span>
  )
}
