import * as THREE from 'three'
import { ENV, type SectionId } from '../lib/world'

export type Shot = { pos: THREE.Vector3; look: THREE.Vector3 }
export type Ctx = { p: number; aspect: number; portrait: boolean }

const fitDist = (halfW: number, halfH: number, aspect: number, fov = 50) => {
  const t = Math.tan(THREE.MathUtils.degToRad(fov) / 2)
  return Math.max(halfH / t, halfW / (t * aspect))
}
const lerp = THREE.MathUtils.lerp
const set = (o: Shot, px: number, py: number, pz: number, lx: number, ly: number, lz: number) => {
  o.pos.set(px, py, pz)
  o.look.set(lx, ly, lz)
}

export const OASIS_X = [-21, -7, 7, 21]

export const shots: Record<SectionId, (c: Ctx, o: Shot) => void> = {
  top: (c, o) => {
    const d = fitDist(c.portrait ? 9 : 14, c.portrait ? 7 : 9, c.aspect)
    set(o, 0, 0.8, ENV.hero + d, c.portrait ? 0 : -1.2, c.portrait ? -3.4 : -2.4, ENV.hero)
  },
  about: (c, o) => set(o, lerp(5, 1, c.p), 1.5, ENV.about + 17, lerp(0, -3, c.p), 0, ENV.about - 4),
  experience: (c, o) => set(o, lerp(-4, 0, c.p), 0.5, ENV.experience + 18, lerp(2, 4, c.p), 0, ENV.experience - 4),
  skills: (c, o) => set(o, lerp(3, -3, c.p), 1, ENV.skills + 18, lerp(-2, 0, c.p), 0, ENV.skills - 4),
  ecosystem: (c, o) => {
    const d = fitDist(c.portrait ? 9 : 17, 8, c.aspect)
    set(o, lerp(-2, 2, c.p), lerp(5, 3, c.p), ENV.ecosystem + d, 0, 0, ENV.ecosystem)
  },
  oasis: (c, o) => {
    const x = c.portrait ? lerp(-21, 21, c.p) : lerp(-12, 12, c.p)
    const d = c.portrait ? fitDist(11, 6, c.aspect) : fitDist(17, 7.5, c.aspect)
    set(o, x, lerp(8, 6, c.p), ENV.oasis + d, x * 0.85, 1.6, ENV.oasis)
  },
  veda: (c, o) => {
    const a = lerp(-0.42, 0.42, c.p)
    const r = c.portrait ? fitDist(13, 11, c.aspect) : fitDist(21, 12, c.aspect)
    const px = c.portrait ? lerp(-13, 13, c.p) : Math.sin(a) * r
    const pz = ENV.veda + (c.portrait ? r : Math.cos(a) * r)
    set(o, px, lerp(5, 2, c.p), pz, c.portrait ? px * 0.8 : -2.5, 0, ENV.veda)
  },
  flow: (c, o) => {
    const x = c.portrait ? lerp(-22, 22, c.p) : lerp(-10, 10, c.p)
    const d = c.portrait ? fitDist(11, 8, c.aspect) : fitDist(19, 9, c.aspect)
    set(o, x, lerp(7, 4, c.p), ENV.flow + d, x * 0.8, 1, ENV.flow)
  },
  education: (c, o) => set(o, lerp(-3, 3, c.p), 1, ENV.education + 18, 3, 0, ENV.education - 4),
  contact: (c, o) => set(o, 0, lerp(1.4, 0.8, c.p), lerp(ENV.contact + 24, ENV.contact + 17, c.p), 0, 0, ENV.contact),
}

/** Sideways swoop (world units) applied mid-flight so the camera never cuts through wide environments. */
export const arcs: Partial<Record<SectionId, number>> = {
  ecosystem: -30, // ecosystem → oasis
  oasis: 38, // oasis → veda
  veda: -38, // veda → flow
  flow: 30, // flow → education
}

/** Camera framing when a 3D object is focused. */
export function focusShot(key: string, anchor: THREE.Vector3, portrait: boolean, o: Shot) {
  const [group] = key.split(':')
  const back = group === 'oasis' ? (portrait ? 17 : 13) : group === 'veda' ? (portrait ? 13 : 9.5) : group === 'flow' ? (portrait ? 14 : 10) : 12
  const up = group === 'oasis' ? 4.2 : 1.6
  // shift framing so the focused object sits beside the info panel on desktop
  const side = portrait ? 0 : group === 'oasis' ? 2.8 : 2.4
  o.pos.set(anchor.x - side * 0.4, anchor.y + up, anchor.z + back)
  o.look.set(anchor.x + side, anchor.y + (group === 'oasis' ? 1.2 : 0), anchor.z)
}
