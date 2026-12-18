import { motion, useInView, useReducedMotion } from 'framer-motion'
import { useRef, type CSSProperties, type ReactNode } from 'react'
import { useStore } from '../lib/store'

export function Reveal({ children, delay = 0, y = 32, className = '' }: { children: ReactNode; delay?: number; y?: number; className?: string }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y, filter: 'blur(8px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-8% 0px' }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

/** Masked line reveal for headings. Visibility is observed on the wrapper (not the clipped child). */
export function Lines({ lines, className = '', delay = 0 }: { lines: ReactNode[]; className?: string; delay?: number }) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true, margin: '-6% 0px' })
  const show = reduce || seen
  return (
    <span ref={ref} className={`block ${className}`}>
      {lines.map((l, i) => (
        <span key={i} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
          <motion.span
            className="block"
            initial={reduce ? false : { y: '110%' }}
            animate={{ y: show ? 0 : '110%' }}
            transition={{ duration: 1, delay: delay + i * 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            {l}
          </motion.span>
        </span>
      ))}
    </span>
  )
}

export function Eyebrow({ n, children }: { n?: string; children: ReactNode }) {
  return (
    <p className="eyebrow">
      {n && <span className="opacity-60">{n}</span>}
      {children}
    </p>
  )
}

export function Chip({ children, color = '#38e1ff', glow = false }: { children: ReactNode; color?: string; glow?: boolean }) {
  return (
    <span
      className="mono inline-flex items-center gap-2 rounded-full px-4 py-2 text-[clamp(.8125rem,.95vw,.9375rem)] tracking-[0.1em] uppercase"
      style={{ color, border: `1px solid ${color}55`, background: `${color}14`, boxShadow: glow ? `0 0 24px ${color}40` : undefined }}
    >
      {children}
    </span>
  )
}

/** Cursor-following spotlight for cards. */
export function spotProps(color = 'rgba(56,225,255,.16)') {
  return {
    style: { ['--spot' as string]: color } as CSSProperties,
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      const r = e.currentTarget.getBoundingClientRect()
      e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
      e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
    },
  }
}

/** Sticky stage: a tall scroll track holding a viewport-height overlay. */
export function Track({ id, vh, children, label }: { id: string; vh: number; children: ReactNode; label: string }) {
  return (
    <section id={id} aria-label={label} className="relative z-10" style={{ height: `${vh}svh` }}>
      <div className="pointer-events-none sticky top-0 flex h-svh flex-col justify-between overflow-hidden px-5 pb-6 pt-24 md:px-10 md:pb-8 md:pt-28">
        <div className="track-safe absolute inset-0 -z-10" aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-gradient-to-t from-[#02030a]/70 to-transparent" aria-hidden="true" />
        {children}
      </div>
    </section>
  )
}

export function useSection() {
  return useStore((s) => s.section)
}
