import { Menu, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { nav } from '../data/content'
import { scrollToId, setScrollLocked } from '../lib/scroll'
import { useStore } from '../lib/store'
import ResumeButton from './ResumeButton'

const MAP: Record<string, string> = { ecosystem: 'skills', flow: 'veda' }

/** Permanent top menu: stays fixed while scrolling, highlights the current section and jumps to a section on click. */
export default function Nav() {
  const section = useStore((s) => s.section)
  const active = MAP[section] ?? section
  const [open, setOpen] = useState(false)
  // The progress bar is updated through a ref so scrolling never re-renders the navigation.
  const bar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const on = () => {
      const p = Math.min(1, window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight))
      if (bar.current) bar.current.style.width = `${p * 100}%`
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  // Full-screen menu: lock page scroll, close on Escape, and always restore scrolling on unmount.
  useEffect(() => {
    if (!open) return
    setScrollLocked(true)
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); setScrollLocked(false) }
  }, [open])
  // Close the menu if the viewport grows to the desktop layout.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const on = () => { if (mq.matches) setOpen(false) }
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  const go = (e: React.MouseEvent, id: string) => { e.preventDefault(); setOpen(false); scrollToId(id) }
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#050816]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] max-w-[1600px] items-center justify-between gap-4 px-[clamp(1rem,3vw,2.5rem)]">
          <a href="#top" onClick={(e) => go(e, 'top')} aria-label="Priyanka Kethireddy — home" className="flex shrink-0 items-center gap-3">
            <span className="font-display text-[1.7rem] font-extrabold italic leading-none tracking-tight" style={{ background: 'linear-gradient(100deg,#1ac8ff,#6a7bff)', WebkitBackgroundClip: 'text', color: 'transparent' }}>PK</span>
            <span className="font-display hidden text-[1.05rem] font-medium text-white xl:inline">Priyanka Kethireddy</span>
          </a>
          <nav aria-label="Sections" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {nav.map((n) => (
                <li key={n.id}>
                  <a href={`#${n.id}`} onClick={(e) => go(e, n.id)} aria-current={active === n.id ? 'true' : undefined}
                    className={`relative block rounded-full border px-4 py-2 text-[.95rem] font-medium transition-all ${active === n.id ? 'border-blue-400/80 bg-blue-500/15 text-white shadow-[0_0_20px_rgba(59,130,255,.6)]' : 'border-transparent text-slate-200 hover:text-white'}`}>
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-3">
            <ResumeButton className="hidden items-center gap-2 rounded-full border border-white/30 bg-white/[0.05] px-5 py-2.5 text-[.95rem] text-white transition hover:border-cyan-300 sm:inline-flex" />
            <button data-ui type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)} className="grid h-11 w-11 place-items-center rounded-full border border-white/25 text-white lg:hidden">
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        <div ref={bar} className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-cyan-300 to-violet-400" style={{ width: '0%' }} aria-hidden="true" />
      </header>

      {open && (
        <div className="fixed inset-0 z-40 flex flex-col justify-center bg-[#050816]/96 px-8 pt-16 backdrop-blur-xl lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <ul className="space-y-1">
            {nav.map((n, i) => (
              <li key={n.id}><a href={`#${n.id}`} onClick={(e) => go(e, n.id)} className={`font-display flex items-baseline gap-4 py-2 text-[clamp(1.9rem,8.5vw,2.8rem)] font-bold tracking-tight ${active === n.id ? 'aurora-text' : 'text-white'}`}><span className="mono text-[.8rem] text-cyan-300">0{i + 1}</span>{n.label}</a></li>
            ))}
          </ul>
          <ResumeButton className="mt-8 inline-flex w-fit items-center gap-2 rounded-full border border-white/30 px-6 py-3 text-white" onDone={() => setOpen(false)} />
        </div>
      )}
    </>
  )
}
