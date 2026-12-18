import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mulberry32 } from '../lib/world'
import { BOOST, MOTION, trailMat } from './materials'

/** Moving light trails: comets of different speed, length, colour and depth streaking around the camera. */
export function Trails({ mobile }: { mobile: boolean }) {
  const box = useMemo(() => new THREE.Vector3(90, 54, 150), [])
  const mat = useMemo(() => trailMat(box), [box])
  const geo = useMemo(() => {
    const n = mobile ? 90 : 260
    const r = mulberry32(777)
    const pos = new Float32Array(n * 2 * 3), end = new Float32Array(n * 2), seed = new Float32Array(n * 2 * 4), dir = new Float32Array(n * 2 * 3)
    for (let i = 0; i < n; i++) {
      const p = [r() * box.x, r() * box.y, r() * box.z]
      const d = new THREE.Vector3((r() - 0.5) * 1.3, (r() - 0.5) * 0.45, (r() < 0.5 ? 1 : -1) * (0.55 + r() * 0.9)).normalize()
      const sd = [r(), r(), r(), r()]
      for (let k = 0; k < 2; k++) {
        const v = i * 2 + k
        pos.set(p, v * 3)
        dir.set([d.x, d.y, d.z], v * 3)
        seed.set(sd, v * 4)
        end[v] = k
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aDir', new THREE.BufferAttribute(dir, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4))
    g.setAttribute('aEnd', new THREE.BufferAttribute(end, 1))
    return g
  }, [mobile, box])
  useEffect(() => () => { geo.dispose(); mat.dispose() }, [geo, mat])
  useFrame(({ camera }) => { mat.uniforms.uCam.value.copy(camera.position) })
  return <lineSegments geometry={geo} material={mat} frustumCulled={false} renderOrder={6} />
}

const KINDS = ['ico', 'octa', 'tetra', 'torus', 'box'] as const
const COLORS = ['#38e1ff', '#5a8cff', '#9a7cff', '#34e0b0']

/** Slowly rotating wireframe solids and glowing rings scattered along the whole flight path, so every section has depth. */
export function Drifters({ mobile }: { mobile: boolean }) {
  const items = useMemo(() => {
    const r = mulberry32(4242)
    const n = mobile ? 20 : 54
    return Array.from({ length: n }, (_, i) => {
      const side = r() < 0.5 ? -1 : 1
      return {
        pos: new THREE.Vector3(side * (11 + r() * 26), (r() - 0.5) * 30, 28 - (i / n) * 600 + (r() - 0.5) * 18),
        kind: KINDS[i % KINDS.length],
        s: 0.8 + r() * 2.2,
        spin: new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.5),
        bob: r() * 6.28,
        c: COLORS[i % COLORS.length],
      }
    })
  }, [mobile])
  const geos = useMemo(() => ({
    ico: new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1, 0)),
    octa: new THREE.EdgesGeometry(new THREE.OctahedronGeometry(1.1, 0)),
    tetra: new THREE.EdgesGeometry(new THREE.TetrahedronGeometry(1.2, 0)),
    box: new THREE.EdgesGeometry(new THREE.BoxGeometry(1.4, 1.4, 1.4)),
    torus: new THREE.TorusGeometry(1.2, 0.025, 6, 72),
  }), [])
  const mats = useMemo(() => COLORS.map((c) => new THREE.LineBasicMaterial({ color: new THREE.Color(c).multiplyScalar(2), transparent: true, opacity: 0.6, toneMapped: false, blending: THREE.AdditiveBlending, depthWrite: false })), [])
  const ringMats = useMemo(() => COLORS.map((c) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(2.4), transparent: true, opacity: 0.7, toneMapped: false, blending: THREE.AdditiveBlending, depthWrite: false })), [])
  const refs = useRef<(THREE.Object3D | null)[]>([])
  useEffect(() => () => { Object.values(geos).forEach((g) => g.dispose()); mats.forEach((m) => m.dispose()); ringMats.forEach((m) => m.dispose()) }, [geos, mats, ringMats])
  useFrame(({ clock, camera }) => {
    const t = clock.elapsedTime * MOTION.value
    const o = Math.min(1, 0.45 + BOOST.value * 0.4)
    mats.forEach((m) => { m.opacity = 0.6 * o })
    ringMats.forEach((m) => { m.opacity = 0.7 * o })
    items.forEach((it, i) => {
      const g = refs.current[i]
      if (!g) return
      const near = Math.abs(camera.position.z - it.pos.z) < 120
      g.visible = near
      if (!near) return
      g.rotation.set(t * it.spin.x, t * it.spin.y, t * it.spin.z)
      g.position.set(it.pos.x, it.pos.y + Math.sin(t * 0.4 + it.bob) * 0.9, it.pos.z)
    })
  })
  return (
    <>
      {items.map((it, i) => {
        const ci = COLORS.indexOf(it.c)
        return (
          <group key={i} scale={it.s} ref={(g) => { refs.current[i] = g }}>
            {it.kind === 'torus' ? <mesh geometry={geos.torus} material={ringMats[ci]} /> : <lineSegments geometry={geos[it.kind]} material={mats[ci]} />}
          </group>
        )
      })}
    </>
  )
}
