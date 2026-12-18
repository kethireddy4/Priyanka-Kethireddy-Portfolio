import * as THREE from 'three'
import { SECTIONS, type SectionId } from '../lib/world'
import { anchors } from '../lib/world'
import { arcs, focusShot, shots, type Shot } from './shots'
import { useStore, type Group } from '../lib/store'

type M = { id: SectionId; top: number; h: number }
let metrics: M[] = []

export function measure() {
  const y = window.scrollY
  metrics = SECTIONS.map((id) => {
    const el = document.getElementById(id)
    const r = el?.getBoundingClientRect()
    return { id, top: r ? r.top + y : 0, h: r ? r.height : window.innerHeight }
  })
}

export type SectionState = { i: number; j: number; b: number; p: number; active: SectionId }
export function sectionState(y: number, vh: number): SectionState {
  if (!metrics.length) return { i: 0, j: 0, b: 0, p: 0, active: 'top' }
  let i = 0
  for (let k = 0; k < metrics.length; k++) if (y + 1 >= metrics[k].top) i = k
  const m = metrics[i]
  const len = Math.max(1, m.h - vh)
  const end = m.top + len
  if (y <= end || i === metrics.length - 1) {
    const p = THREE.MathUtils.clamp((y - m.top) / len, 0, 1)
    return { i, j: i, b: 0, p, active: m.id }
  }
  const next = metrics[i + 1]
  const b = THREE.MathUtils.clamp((y - end) / Math.max(1, next.top - end), 0, 1)
  return { i, j: i + 1, b, p: 1, active: b < 0.5 ? m.id : next.id }
}

const A: Shot = { pos: new THREE.Vector3(), look: new THREE.Vector3() }
const B: Shot = { pos: new THREE.Vector3(), look: new THREE.Vector3() }
const F: Shot = { pos: new THREE.Vector3(), look: new THREE.Vector3() }
const ease = (t: number) => t * t * (3 - 2 * t)
const GROUP_OF: Partial<Record<SectionId, Group>> = { oasis: 'oasis', veda: 'veda', flow: 'flow' }

export const camState = { pos: new THREE.Vector3(0, 0.8, 15), look: new THREE.Vector3(), prev: new THREE.Vector3(), init: false, active: '' as string, speed: 0 }

/** Desired camera pose for the current scroll position and focused object. */
export function targetShot(y: number, vh: number, aspect: number, out: Shot): SectionState {
  const s = sectionState(y, vh)
  const portrait = aspect < 1
  shots[SECTIONS[s.i]]({ p: s.p, aspect, portrait }, A)
  if (s.b > 0) {
    shots[SECTIONS[s.j]]({ p: 0, aspect, portrait }, B)
    const e = ease(s.b)
    out.pos.lerpVectors(A.pos, B.pos, e)
    out.look.lerpVectors(A.look, B.look, e)
    const arc = arcs[SECTIONS[s.i]] ?? 0
    out.pos.x += Math.sin(Math.PI * e) * arc
    out.pos.y += Math.sin(Math.PI * e) * Math.abs(arc) * 0.1
  } else {
    out.pos.copy(A.pos)
    out.look.copy(A.look)
  }
  const g = GROUP_OF[s.active]
  const id = g && s.b === 0 ? useStore.getState().focus[g] : null
  if (g && id) {
    const a = anchors.get(`${g}:${id}`)
    if (a) {
      focusShot(`${g}:${id}`, a, portrait, F)
      out.pos.copy(F.pos)
      out.look.copy(F.look)
    }
  }
  return s
}
