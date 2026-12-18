import * as THREE from 'three'

/** World-space Z of every environment along the flight path. */
export const ENV = {
  hero: 0,
  about: -62,
  experience: -108,
  skills: -152,
  ecosystem: -205,
  oasis: -272,
  veda: -362,
  flow: -446,
  education: -494,
  contact: -552,
} as const

/** Section DOM ids, in page order. */
export const SECTIONS = ['top', 'about', 'experience', 'skills', 'ecosystem', 'oasis', 'veda', 'flow', 'education', 'contact'] as const
export type SectionId = (typeof SECTIONS)[number]

/** World positions of focusable 3D objects, registered by the scene. */
export const anchors = new Map<string, THREE.Vector3>()

export const hdr = (hex: string, k = 1) => new THREE.Color(hex).multiplyScalar(k)

export function mulberry32(a: number) {
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** True when a pointer event started on a UI element (so 3D should ignore it). */
export function fromUI(e: { nativeEvent?: Event }): boolean {
  const t = e.nativeEvent?.target as HTMLElement | null | undefined
  return !!t?.closest?.('[data-ui]')
}

/** Which page section each interactive group lives in. */
export const GROUP_SECTION = { oasis: 'oasis', veda: 'veda', flow: 'flow', eco: 'ecosystem' } as const
