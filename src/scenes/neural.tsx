import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { mulberry32 } from '../lib/world'
import { filamentMat, nodeMat } from './materials'

export type NetOpts = {
  seed: number
  count: number
  place: (r: () => number, i: number) => THREE.Vector3
  k: number
  maxDist: number
  curve: number
  segs?: number
}

/** Procedural neural network: k-nearest connections drawn as curved filaments. */
export function buildNetwork(o: NetOpts) {
  const r = mulberry32(o.seed)
  const pts = Array.from({ length: o.count }, (_, i) => o.place(r, i))
  const edges = new Set<string>()
  const deg = new Array(o.count).fill(0)
  const list: [number, number][] = []
  for (let i = 0; i < o.count; i++) {
    const near = pts
      .map((p, j) => ({ j, d: p.distanceTo(pts[i]) }))
      .filter((x) => x.j !== i && x.d < o.maxDist)
      .sort((a, b) => a.d - b.d)
      .slice(0, o.k)
    for (const { j } of near) {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`
      if (!edges.has(key)) {
        edges.add(key)
        list.push([i, j])
        deg[i]++
        deg[j]++
      }
    }
  }
  const segs = o.segs ?? 10
  const pos: number[] = []
  const aT: number[] = []
  const aSeed: number[] = []
  const a = new THREE.Vector3()
  const b = new THREE.Vector3()
  const m = new THREE.Vector3()
  const perp = new THREE.Vector3()
  const q0 = new THREE.Vector3()
  const q1 = new THREE.Vector3()
  const bez = (t: number, out: THREE.Vector3) => {
    const u = 1 - t
    return out.set(u * u * a.x + 2 * u * t * m.x + t * t * b.x, u * u * a.y + 2 * u * t * m.y + t * t * b.y, u * u * a.z + 2 * u * t * m.z + t * t * b.z)
  }
  for (const [i, j] of list) {
    a.copy(pts[i])
    b.copy(pts[j])
    m.addVectors(a, b).multiplyScalar(0.5)
    perp.set(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(a.distanceTo(b) * o.curve)
    m.add(perp)
    const seed = r()
    for (let s = 0; s < segs; s++) {
      bez(s / segs, q0)
      bez((s + 1) / segs, q1)
      pos.push(q0.x, q0.y, q0.z, q1.x, q1.y, q1.z)
      aT.push(s / segs, (s + 1) / segs)
      aSeed.push(seed, seed)
    }
  }
  const lineGeo = new THREE.BufferGeometry()
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  lineGeo.setAttribute('aT', new THREE.Float32BufferAttribute(aT, 1))
  lineGeo.setAttribute('aSeed', new THREE.Float32BufferAttribute(aSeed, 1))

  const nodeGeo = new THREE.BufferGeometry()
  const np = new Float32Array(o.count * 3)
  pts.forEach((p, i) => p.toArray(np, i * 3))
  nodeGeo.setAttribute('position', new THREE.BufferAttribute(np, 3))
  nodeGeo.setAttribute('aSeed', new THREE.Float32BufferAttribute(pts.map(() => r()), 1))
  nodeGeo.setAttribute('aSize', new THREE.Float32BufferAttribute(deg.map((d) => 1.4 + Math.min(d, 6) * 0.45 + r() * 0.6), 1))
  return { lineGeo, nodeGeo }
}

export function Neural({
  opts,
  amp = 0.35,
  colA = '#38e1ff',
  colB = '#7a6cff',
  base = 0.35,
  nodeScale = 1,
}: {
  opts: NetOpts
  amp?: number
  colA?: string
  colB?: string
  base?: number
  nodeScale?: number
}) {
  const { lineGeo, nodeGeo } = useMemo(() => buildNetwork(opts), [opts])
  const lm = useMemo(() => filamentMat({ colA, colB, amp, base }), [colA, colB, amp, base])
  const nm = useMemo(() => {
    const m = nodeMat(amp)
    m.uniforms.uHi.value = 0
    return m
  }, [amp])
  useEffect(() => () => { lineGeo.dispose(); nodeGeo.dispose() }, [lineGeo, nodeGeo])
  useEffect(() => () => { lm.dispose(); nm.dispose() }, [lm, nm])
  return (
    <group scale={nodeScale === 1 ? 1 : 1}>
      <lineSegments geometry={lineGeo} material={lm} frustumCulled={false} />
      <points geometry={nodeGeo} material={nm} frustumCulled={false} />
    </group>
  )
}

/* Distribution helpers */
const dir = (r: () => number) => {
  const u = r() * 2 - 1
  const t = r() * Math.PI * 2
  const s = Math.sqrt(1 - u * u)
  return new THREE.Vector3(s * Math.cos(t), u, s * Math.sin(t))
}
export const organismPlace = (inner = 2.1, outer = 7.2) => (r: () => number) => {
  const d = dir(r)
  const rad = inner + Math.pow(r(), 0.7) * (outer - inner)
  const lobe = d.x > 0 ? 1 : -1
  const p = d.multiplyScalar(rad)
  p.x = p.x * 1.2 + lobe * 0.5
  p.y *= 0.88
  p.z *= 1.05
  return p
}
export const fieldPlace = (w: number, h: number, depth: number, hollow = 0) => (r: () => number) => {
  let x = (r() - 0.5) * w
  const y = (r() - 0.5) * h
  if (hollow && Math.abs(x) < hollow) x = Math.sign(x || 1) * (hollow + r() * (w / 2 - hollow))
  return new THREE.Vector3(x, y, (r() - 0.5) * depth)
}
export const shellPlace = (inner: number, outer: number, flat = 1) => (r: () => number) => {
  const d = dir(r)
  const rad = inner + Math.pow(r(), 1.6) * (outer - inner)
  d.multiplyScalar(rad)
  d.y *= flat
  return d
}
