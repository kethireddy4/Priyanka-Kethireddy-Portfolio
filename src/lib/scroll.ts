import type Lenis from 'lenis'

let lenis: Lenis | null = null
export const setLenis = (l: Lenis | null) => {
  lenis = l
}

const HEADER = 68

/** Scroll to a section by id (accounts for the fixed header; falls back to a plain jump if smooth scrolling is interrupted). */
export function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  const y = id === 'top' ? 0 : Math.max(0, el.getBoundingClientRect().top + window.scrollY - HEADER)
  if (lenis) {
    lenis.scrollTo(y, { duration: 0.9 })
    window.setTimeout(() => { if (Math.abs(window.scrollY - y) > 8) window.scrollTo(0, y) }, 1500)
  } else {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' })
  }
}

/** Pause / resume page scrolling (used while the full-screen mobile menu is open). */
export function setScrollLocked(locked: boolean) {
  if (locked) lenis?.stop()
  else lenis?.start()
  document.documentElement.style.overflow = locked ? 'hidden' : ''
}

/** Jump to the very top without animation. */
export function jumpTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true })
  window.scrollTo(0, 0)
}
