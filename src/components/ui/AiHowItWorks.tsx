import { useEffect, useRef } from 'react'
import './ai-how-it-works.css'

const NS = 'http://www.w3.org/2000/svg'
const IN_T = [2.7, 3.2, 2.5, 2.6, 3.3, 2.9]
const IN_P0 = [0.14, 0.62, 0.38, 0.5, 0.02, 0.86]
const ANS_P = 4.2
const RAIL_T = 2.4

type FlowPath = {
  el: SVGPathElement
  len: number
  step: number
  n: number
  pts: Float32Array
  vis0: number
  arrive: number
}

const sources = [
  { icon: 'aiw-i-invoice', label: 'Invoice', extra: ' terbuka', hint: 'Status dan nominal' },
  { icon: 'aiw-i-card', label: 'Pembayaran', extra: '', hint: 'Transfer dan QRIS' },
  { icon: 'aiw-i-cal', label: 'Janji bayar', extra: '', hint: 'Tanggal komitmen' },
  { icon: 'aiw-i-flag', label: 'Proyek', extra: ' & milestone', hint: 'Progres dan tagihan' },
  { icon: 'aiw-i-clock', label: 'Jatuh tempo', extra: '', hint: 'Tanggal dan status' },
  { icon: 'aiw-i-users', label: 'Klien', extra: '', hint: 'Nama dan kontak' },
]

export default function AiHowItWorks() {
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const flow = root.querySelector<HTMLElement>('.aiw-flow')
    const wires = root.querySelector<SVGSVGElement>('svg.aiw-wires')
    const cvs = root.querySelector<HTMLCanvasElement>('canvas.aiw-sparks')
    const glowEl = root.querySelector<HTMLElement>('.aiw-n-glow')
    const nodeEl = root.querySelector<HTMLElement>('.aiw-node')
    const ringEl = root.querySelector<HTMLElement>('.aiw-n-ring')
    if (!flow || !wires || !cvs || !glowEl || !nodeEl || !ringEl) return
    const ctx = cvs.getContext('2d')
    if (!ctx) return

    const chips = Array.from(flow.querySelectorAll<HTMLElement>('.aiw-chip'))
    const ports = chips.map((chip) => chip.querySelector<HTMLElement>('.aiw-port'))
    const nums = Array.from(flow.querySelectorAll<HTMLElement>('.aiw-st-n'))
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const wideMQ = window.matchMedia('(min-width: 1024px)')
    const fineMQ = window.matchMedia('(hover: hover) and (pointer: fine)')

    const hex = getComputedStyle(root).getPropertyValue('--primary').trim() || '#1257E3'
    const RGB = [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16)).join(',')
    const col = (a: number) => `rgba(${RGB},${a.toFixed(3)})`

    const sprite = document.createElement('canvas')
    sprite.width = 64
    sprite.height = 64
    const spriteCtx = sprite.getContext('2d')
    if (spriteCtx) {
      const gradient = spriteCtx.createRadialGradient(32, 32, 0, 32, 32, 32)
      gradient.addColorStop(0, col(0.42))
      gradient.addColorStop(0.45, col(0.13))
      gradient.addColorStop(1, col(0))
      spriteCtx.fillStyle = gradient
      spriteCtx.fillRect(0, 0, 64, 64)
    }

    let W = 0
    let H = 0
    let dpr = 1
    let ready = false
    let cx = 0
    let cy = 0
    let R = 0
    let ins: FlowPath[] = []
    let rail: { x1: number; x3: number; y: number } | null = null
    let tail = 60
    const ripples: number[] = []
    const waves: number[] = []
    const comets = IN_T.map((T, i) => ({ T, p: IN_P0[i], wait: 0, speed: 1, alpha: 1, arrived: false }))
    let ansT = ANS_P - 1.2
    let hover = -1
    let running = false
    let inView = false
    let raf = 0
    let last = 0
    let now = performance.now()

    const ease = (p: number) => p - Math.sin(2 * Math.PI * p) * 0.048
    const sample = (el: SVGPathElement): FlowPath => {
      const len = el.getTotalLength()
      const step = 2
      const n = Math.max(2, Math.ceil(len / step) + 1)
      const pts = new Float32Array(n * 2)
      for (let k = 0; k < n; k++) {
        const q = el.getPointAtLength(Math.min(len, k * step))
        pts[2 * k] = q.x
        pts[2 * k + 1] = q.y
      }
      return { el, len, step, n, pts, vis0: 0, arrive: 0 }
    }

    const P = [0, 0]
    const at = (s: FlowPath, d: number) => {
      const f = Math.max(0, Math.min(s.len, d)) / s.step
      const k = Math.min(s.n - 2, Math.floor(f))
      const t = f - k
      const a = s.pts
      P[0] = a[2 * k] + (a[2 * k + 2] - a[2 * k]) * t
      P[1] = a[2 * k + 1] + (a[2 * k + 3] - a[2 * k + 1]) * t
      return P
    }

    const firstLen = (s: FlowPath, test: (x: number, y: number) => boolean) => {
      for (let k = 0; k < s.n; k++) {
        if (test(s.pts[2 * k], s.pts[2 * k + 1])) return Math.min(s.len, k * s.step)
      }
      return s.len
    }

    const addPath = (d: string, cls: string) => {
      const el = document.createElementNS(NS, 'path')
      el.setAttribute('d', d)
      el.setAttribute('class', cls)
      wires.appendChild(el)
      return el
    }

    const build = () => {
      const box = flow.getBoundingClientRect()
      if (!box.width || !box.height) return
      W = box.width
      H = box.height
      const wide = wideMQ.matches
      dpr = Math.min(2, window.devicePixelRatio || 1)
      cvs.width = Math.round(W * dpr)
      cvs.height = Math.round(H * dpr)
      wires.setAttribute('viewBox', `0 0 ${W} ${H}`)
      wires.textContent = ''

      const rel = (el: Element) => {
        const r = el.getBoundingClientRect()
        return {
          l: r.left - box.left,
          t: r.top - box.top,
          r: r.right - box.left,
          b: r.bottom - box.top,
          w: r.width,
          h: r.height,
        }
      }

      const n = rel(nodeEl)
      cx = n.l + n.w / 2
      cy = n.t + n.h / 2
      R = n.w / 2
      glowEl.style.transform = `translate(${cx}px, ${cy}px)`
      glowEl.style.opacity = '0.85'
      const inNode = (x: number, y: number) => (x - cx) * (x - cx) + (y - cy) * (y - cy) <= R * R
      tail = wide ? 64 : 40
      rail = null

      if (wide && nums.length === 3) {
        const a = rel(nums[0])
        const c = rel(nums[2])
        rail = { x1: a.l + a.w / 2, x3: c.l + c.w / 2, y: a.t + a.h / 2 }
        addPath(`M${rail.x1} ${rail.y}H${rail.x3}`, 'w-rail')
      }

      const rects = chips.map(rel)
      const midRowBottom = Math.max(rects[2]?.b ?? 0, rects[3]?.b ?? 0)
      ins = chips.map((_, i) => {
        const r = rects[i]
        const sy = r.t + r.h / 2
        let d: string
        if (wide) {
          const left = i < 3
          const s = left ? 1 : -1
          const a = ((left ? i : i - 3) - 1) * 0.42
          const ux = s * Math.cos(a)
          const uy = -Math.sin(a)
          const x0 = left ? r.r : r.l
          const ex = cx - R * ux
          const ey = cy - R * uy
          const k = Math.abs(ex - x0)
          d = `M${x0 - s * 12} ${sy}H${x0}C${x0 + s * k * 0.5} ${sy} ${ex - ux * k * 0.42} ${ey - uy * k * 0.42} ${ex} ${ey}L${cx - ux * R * 0.3} ${cy - uy * R * 0.3}`
        } else {
          const left = !(i & 1)
          const s = left ? 1 : -1
          const row = i >> 1
          const x0 = left ? r.r : r.l
          const start = `M${x0 - s * 12} ${sy}H${x0}`
          if (row === 0) {
            const xc = cx - s * Math.max(3, (cx - (left ? r.r : 2 * cx - r.l)) * 0.35)
            const yv = midRowBottom + 6
            const b = (9 * Math.PI) / 180
            const ex = cx - s * R * Math.sin(b)
            const ey = cy - R * Math.cos(b)
            const ux = s * Math.sin(b)
            const uy = Math.cos(b)
            const k = ey - yv
            d = `${start}Q${xc} ${sy} ${xc} ${sy + 14}V${yv}C${xc} ${yv + k * 0.5} ${ex - ux * k * 0.45} ${ey - uy * k * 0.45} ${ex} ${ey}L${cx - ux * R * 0.3} ${cy - uy * R * 0.3}`
          } else if (row === 1) {
            const b = (40 * Math.PI) / 180
            const ex = cx - s * R * Math.sin(b)
            const ey = cy - R * Math.cos(b)
            const ux = s * Math.sin(b)
            const uy = Math.cos(b)
            const k = ey - sy
            d = `${start}C${x0} ${sy + k * 0.5} ${ex - ux * k * 0.45} ${ey - uy * k * 0.45} ${ex} ${ey}L${cx - ux * R * 0.3} ${cy - uy * R * 0.3}`
          } else {
            const b = (28 * Math.PI) / 180
            const ex = cx - s * R * Math.sin(b)
            const ey = cy + R * Math.cos(b)
            const ux = s * Math.sin(b)
            const uy = -Math.cos(b)
            const k = sy - ey
            d = `${start}C${x0} ${sy - k * 0.5} ${ex - ux * k * 0.45} ${ey - uy * k * 0.45} ${ex} ${ey}L${cx - ux * R * 0.3} ${cy - uy * R * 0.3}`
          }
        }
        const s = sample(addPath(d, 'w-in'))
        s.vis0 = 12
        s.arrive = firstLen(s, inNode)
        if (hover === i) s.el.classList.add('on')
        return s
      })

      const ref = wide ? 260 : 200
      ins.forEach((s, i) => {
        comets[i].T = IN_T[i] * Math.max(0.55, Math.min(1.2, (s.arrive - s.vis0) / ref))
        comets[i].arrived = ease(comets[i].p) * s.len >= s.arrive
      })
      wires.classList.toggle('dim', hover >= 0)
      ready = true
    }

    const PORT: Keyframe[] = [
      { backgroundColor: '#fff', boxShadow: `0 0 0 0 ${col(0)}`, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      { backgroundColor: hex, boxShadow: `0 0 10px 3px ${col(0.35)}`, offset: 0.25, easing: 'ease-in-out' },
      { backgroundColor: '#fff', boxShadow: `0 0 0 0 ${col(0)}` },
    ]
    const RING: Keyframe[] = [
      { scale: '1', easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      { scale: '1.05', offset: 0.3, easing: 'ease-in-out' },
      { scale: '1' },
    ]
    const GLOW: Keyframe[] = [
      { opacity: 0.85, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      { opacity: 1, offset: 0.3, easing: 'ease-in-out' },
      { opacity: 0.85 },
    ]
    const launch = (i: number) => {
      const port = ports[i]
      if (port && typeof port.animate === 'function') port.animate(PORT, { duration: 900 })
    }
    const answer = () => {
      waves.push(now)
      if (typeof ringEl.animate === 'function') ringEl.animate(RING, { duration: 1500 })
      if (typeof glowEl.animate === 'function') glowEl.animate(GLOW, { duration: 1800 })
    }

    const tick = (dt: number) => {
      const f = Math.min(1, dt * 6)
      comets.forEach((c, i) => {
        const s = ins[i]
        if (!s) return
        c.speed += ((hover === i ? 2.2 : 1) - c.speed) * f
        c.alpha += ((hover < 0 || hover === i ? 1 : 0.35) - c.alpha) * f
        if (c.wait > 0) {
          c.wait -= dt * c.speed
          if (c.wait <= 0) {
            c.wait = 0
            c.p = 0
            c.arrived = false
            launch(i)
          }
          return
        }
        c.p += (dt * c.speed) / c.T
        if (!c.arrived && ease(c.p) * s.len >= s.arrive) {
          c.arrived = true
          if (!ripples.length || now - ripples[ripples.length - 1] > 420) ripples.push(now)
        }
        if (c.p >= 1) {
          c.p = 1
          c.wait = 0.25 + Math.random() * 0.9
        }
      })
      ansT += dt
      if (ansT >= ANS_P) {
        ansT -= ANS_P
        answer()
      }
      while (ripples.length && now - ripples[0] > 1100) ripples.shift()
      while (waves.length && now - waves[0] > 1900) waves.shift()
    }

    const comet = (
      s: FlowPath,
      head: number,
      len: number,
      w: number,
      r: number,
      a: number,
      g: number,
    ) => {
      const t0 = Math.max(0, head - len)
      at(s, t0)
      const x0 = P[0]
      const y0 = P[1]
      ctx.beginPath()
      ctx.moveTo(x0, y0)
      for (let d = t0 + 4; d < head; d += 4) {
        at(s, d)
        ctx.lineTo(P[0], P[1])
      }
      at(s, head)
      const hx = P[0]
      const hy = P[1]
      ctx.lineTo(hx, hy)
      const gr = ctx.createLinearGradient(x0, y0, hx, hy)
      gr.addColorStop(0, col(0))
      gr.addColorStop(1, col(a))
      ctx.strokeStyle = gr
      ctx.lineWidth = w
      ctx.stroke()
      ctx.globalAlpha = a
      ctx.drawImage(sprite, hx - g, hy - g, g * 2, g * 2)
      ctx.globalAlpha = 1
      ctx.fillStyle = col(a)
      ctx.beginPath()
      ctx.arc(hx, hy, r, 0, Math.PI * 2)
      ctx.fill()
    }

    const ring = (t0: number, dur: number, grow: number, a0: number, w: number) => {
      const k = (now - t0) / dur
      if (k < 0 || k > 1) return
      ctx.strokeStyle = col(a0 * (1 - k) * (1 - k))
      ctx.lineWidth = w
      ctx.beginPath()
      ctx.arc(cx, cy, R + 2 + (1 - Math.pow(1 - k, 3)) * grow, 0, Math.PI * 2)
      ctx.stroke()
    }

    const paint = (still: boolean) => {
      if (!ready) return
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      if (still) {
        ins.forEach((s) => comet(s, (s.vis0 + s.arrive) / 2 + tail * 0.4, tail, 2, 2.25, 1, 9))
        return
      }
      for (const t0 of ripples) ring(t0, 1100, 18, 0.16, 1)
      for (const t0 of waves) ring(t0, 1800, 36, 0.26, 1.5)
      if (rail) {
        const u = ((ansT + RAIL_T / 2) % ANS_P) / RAIL_T
        if (u <= 1) {
          const x = rail.x1 + (rail.x3 - rail.x1) * u
          const a = Math.pow(Math.sin(Math.PI * u), 0.7) * 0.55
          const half = 64
          const g = ctx.createLinearGradient(x - half, 0, x + half, 0)
          g.addColorStop(0, col(0))
          g.addColorStop(0.5, col(a))
          g.addColorStop(1, col(0))
          ctx.strokeStyle = g
          ctx.lineWidth = 1.5
          ctx.beginPath()
          ctx.moveTo(x - half, rail.y)
          ctx.lineTo(x + half, rail.y)
          ctx.stroke()
        }
      }
      comets.forEach((c, i) => {
        const s = ins[i]
        if (s && c.wait <= 0) comet(s, ease(c.p) * s.len, tail, 2, 2.25, c.alpha, 9)
      })
    }

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.05, Math.max(0, (t - last) / 1000))
      last = t
      now = t
      if (!ready) return
      tick(dt)
      paint(false)
    }

    const sync = () => {
      const go = ready && inView && !document.hidden && !reduce.matches
      if (go && !running) {
        running = true
        flow.classList.add('run')
        last = now = performance.now()
        raf = requestAnimationFrame(frame)
      } else if (!go && running) {
        running = false
        flow.classList.remove('run')
        cancelAnimationFrame(raf)
      }
      if (!running) paint(reduce.matches)
    }

    const setHover = (i: number) => {
      if (hover === i) return
      hover = i
      wires.classList.toggle('dim', i >= 0)
      ins.forEach((s, j) => s.el.classList.toggle('on', j === i))
    }

    const off: (() => void)[] = []
    chips.forEach((chip, i) => {
      const enter = (e: PointerEvent) => {
        if (e.pointerType === 'mouse' && fineMQ.matches) setHover(i)
      }
      const leave = () => setHover(-1)
      chip.addEventListener('pointerenter', enter)
      chip.addEventListener('pointerleave', leave)
      off.push(() => {
        chip.removeEventListener('pointerenter', enter)
        chip.removeEventListener('pointerleave', leave)
      })
    })

    const rebuild = () => {
      build()
      sync()
    }
    rebuild()

    const ro = new ResizeObserver(rebuild)
    ro.observe(flow)
    if (document.fonts && document.fonts.ready) void document.fonts.ready.then(rebuild)

    let io: IntersectionObserver | null = null
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          inView = entries[entries.length - 1].isIntersecting
          sync()
        },
        { rootMargin: '64px 0px' },
      )
      io.observe(flow)
    } else {
      inView = true
      sync()
    }

    document.addEventListener('visibilitychange', sync)
    reduce.addEventListener('change', sync)

    return () => {
      if (raf) cancelAnimationFrame(raf)
      ro.disconnect()
      io?.disconnect()
      document.removeEventListener('visibilitychange', sync)
      reduce.removeEventListener('change', sync)
      for (const remove of off) remove()
      flow.classList.remove('run')
      wires.textContent = ''
    }
  }, [])

  return (
    <div className="aiw" ref={rootRef}>
      <svg className="aiw-sprite" width="0" height="0" aria-hidden="true" focusable="false">
        <symbol id="aiw-i-flow" viewBox="0 0 24 24">
          <circle cx="6" cy="6" r="2" />
          <circle cx="6" cy="18" r="2" />
          <circle cx="18" cy="12" r="2" />
          <path d="M8 6h2a3 3 0 0 1 3 3v0a3 3 0 0 0 3 3M8 18h2a3 3 0 0 0 3-3v0a3 3 0 0 1 3-3" />
        </symbol>
        <symbol id="aiw-i-invoice" viewBox="0 0 24 24">
          <path d="M6 3.5h12v17l-2.5-1.5L13 20.5 10.5 19 8 20.5 6 19z" />
          <path d="M9 8h6M9 12h6M9 16h3" />
        </symbol>
        <symbol id="aiw-i-card" viewBox="0 0 24 24">
          <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
          <path d="M3.5 10h17M7.5 14.5h3" />
        </symbol>
        <symbol id="aiw-i-cal" viewBox="0 0 24 24">
          <rect x="4" y="5.5" width="16" height="14.5" rx="2" />
          <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
        </symbol>
        <symbol id="aiw-i-flag" viewBox="0 0 24 24">
          <path d="M6 21V4" />
          <path d="M6 5h11l-2 3.5 2 3.5H6" />
        </symbol>
        <symbol id="aiw-i-clock" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5V12l3 2" />
        </symbol>
        <symbol id="aiw-i-users" viewBox="0 0 24 24">
          <circle cx="9" cy="9" r="3" />
          <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
          <path d="M15.5 6.3a3 3 0 0 1 0 5.4M17 14.2a5.5 5.5 0 0 1 3.5 4.8" />
        </symbol>
        <symbol id="aiw-i-click" viewBox="0 0 24 24">
          <path d="M9 4.5v14l3.5-3.5 2.5 4.5 2-1-2.5-4.5H19z" />
        </symbol>
        <symbol id="aiw-i-grid" viewBox="0 0 24 24">
          <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
          <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
          <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
          <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
        </symbol>
        <symbol id="aiw-i-check" viewBox="0 0 24 24">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </symbol>
      </svg>

      <div className="aiw-hb">
        <p className="aiw-pill">
          <span className="dot">
            <svg className="aiw-ico" aria-hidden="true">
              <use href="#aiw-i-flow" />
            </svg>
          </span>
          Cara Kerja Cek AI
        </p>
        <h2 className="aiw-h" id="aiw-title">
          Satu Kali Cek, Tinjau <em>Usulan yang Jelas</em>
        </h2>
        <p className="aiw-intro">
          Cek AI membaca data billing workspace, lalu menyiapkan usulan tindakan berbahasa Indonesia
          yang bisa Anda tinjau.
        </p>
      </div>

      <div className="aiw-flow" role="group" aria-labelledby="aiw-title">
        <div className="aiw-grid-patch" aria-hidden="true" />
        <div className="aiw-n-glow" aria-hidden="true" />
        <svg className="aiw-wires" aria-hidden="true" />
        <canvas className="aiw-sparks" aria-hidden="true" />

        <div className="aiw-dia" aria-hidden="true">
          {sources.map((source, index) => (
            <span className={`aiw-chip c${index + 1}`} key={source.label}>
              <span className="aiw-sd">
                <svg className="aiw-ico">
                  <use href={`#${source.icon}`} />
                </svg>
              </span>
              <span className="aiw-slb">
                <span className="aiw-sn">
                  {source.label}
                  {source.extra ? <span className="aiw-xm">{source.extra}</span> : null}
                </span>
                <span className="aiw-sc">{source.hint}</span>
              </span>
              <i className="aiw-port" />
            </span>
          ))}
          <div className="aiw-node">
            <span className="aiw-n-ring" />
            <span className="aiw-n-disc">
              <span className="aiw-ring" />
              Cek AI
            </span>
          </div>
        </div>

        <ol className="aiw-hw-steps">
          <li>
            <span className="aiw-st-n" aria-hidden="true">
              1
            </span>
            <h4 className="aiw-t-sm">
              <span className="aiw-sr">Langkah 1: </span>Jalankan Cek AI
            </h4>
            <p>
              Buka menu Asisten AI lalu tekan Jalankan Cek AI. AI langsung membaca data billing di
              workspace Anda.
            </p>
            <span className="aiw-tag">
              <svg className="aiw-ico" aria-hidden="true">
                <use href="#aiw-i-click" />
              </svg>
              Satu klik
            </span>
          </li>
          <li>
            <span className="aiw-st-n" aria-hidden="true">
              2
            </span>
            <h4 className="aiw-t-sm">
              <span className="aiw-sr">Langkah 2: </span>AI membaca data workspace
            </h4>
            <p>
              Invoice terbuka, pembayaran, janji bayar, dan milestone ditelusuri untuk menemukan
              tagihan yang perlu ditindaklanjuti.
            </p>
            <span className="aiw-tag">
              <svg className="aiw-ico" aria-hidden="true">
                <use href="#aiw-i-grid" />
              </svg>
              Data workspace
            </span>
          </li>
          <li>
            <span className="aiw-st-n" aria-hidden="true">
              3
            </span>
            <h4 className="aiw-t-sm">
              <span className="aiw-sr">Langkah 3: </span>Usulan siap Anda tinjau
            </h4>
            <p>
              Setiap usulan menjelaskan alasan dan data terkait. Tidak ada invoice atau email yang
              berjalan sebelum Anda menyetujui.
            </p>
            <span className="aiw-tag">
              <svg className="aiw-ico" aria-hidden="true">
                <use href="#aiw-i-check" />
              </svg>
              Perlu persetujuan
            </span>
          </li>
        </ol>
      </div>
    </div>
  )
}
