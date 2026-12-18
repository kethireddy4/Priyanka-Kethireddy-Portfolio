import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../lib/env'

/** Soft glow cursor with a trailing ring that swells over interactive elements. Disabled on touch and for reduced motion. */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (prefersReducedMotion() || window.matchMedia('(pointer: coarse)').matches) return
    let x = -100, y = -100, rx = -100, ry = -100, big = false, raf = 0
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY
      big = !!(e.target as HTMLElement | null)?.closest('a,button,[data-ui],input')
    }
    const tick = () => {
      rx += (x - rx) * 0.16; ry += (y - ry) * 0.16
      if (dot.current) dot.current.style.transform = `translate(${x}px,${y}px)`
      if (ring.current) ring.current.style.transform = `translate(${rx}px,${ry}px) scale(${big ? 1.9 : 1})`
      raf = requestAnimationFrame(tick)
    }
    window.addEventListener('pointermove', move, { passive: true })
    raf = requestAnimationFrame(tick)
    return () => { window.removeEventListener('pointermove', move); cancelAnimationFrame(raf) }
  }, [])
  return (
    <div aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[90] hidden [@media(pointer:fine)]:block">
      <div ref={ring} className="absolute -left-5 -top-5 h-10 w-10 rounded-full border border-cyan-300/60 shadow-[0_0_24px_rgba(0,229,255,.35)] transition-[scale] duration-200" />
      <div ref={dot} className="absolute -left-1 -top-1 h-2 w-2 rounded-full bg-white shadow-[0_0_14px_#00e5ff]" />
    </div>
  )
}
