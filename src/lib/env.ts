let gl2: boolean | null = null
/**
 * True only when a WebGL 2 context can be created. Three.js (r163+) and React Three Fiber require WebGL 2,
 * so a WebGL 1-only browser must take the no-3D fallback instead of mounting <Canvas/> (which would throw).
 * The result is cached and the probe context is released immediately so it does not count against the browser's context limit.
 */
export function hasWebGL(): boolean {
  if (gl2 !== null) return gl2
  if (typeof document === 'undefined') return false
  try {
    const c = document.createElement('canvas')
    const g = c.getContext('webgl2')
    gl2 = !!g
    g?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    gl2 = false
  }
  return gl2
}

export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const isMobile = (): boolean =>
  typeof window !== 'undefined' && (window.innerWidth < 820 || /Android|iPhone|iPad/i.test(navigator.userAgent))

/** Pointer position in [-1, 1], smoothed, shared by the camera rig and scenes. */
export const pointer = { x: 0, y: 0, sx: 0, sy: 0 }
if (typeof window !== 'undefined') {
  window.addEventListener(
    'pointermove',
    (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
    },
    { passive: true },
  )
}

/** Opening animation plays once per page session (unless ?introT=… scrubbing or Replay). Skipped for reduced motion / no WebGL / ?nointro. */
export function shouldPlayIntro(): boolean {
  return false // opening animation removed in this edition
}
export function _legacyShouldPlayIntro(): boolean {
  if (typeof window === 'undefined') return false
  const q = new URLSearchParams(window.location.search)
  if (q.has('nointro')) return false
  if (q.has('introT')) return true
  if (prefersReducedMotion() || !hasWebGL()) return false
  try {
    if (sessionStorage.getItem('intro-seen')) return false
  } catch { /* storage blocked */ }
  return true
}
