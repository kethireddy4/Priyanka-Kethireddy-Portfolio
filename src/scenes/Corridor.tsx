import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { isMobile } from '../lib/env'
import { ENV, mulberry32 } from '../lib/world'
import Env from './Env'
import { MOTION, panelMat } from './materials'
import { Neural, fieldPlace, type NetOpts } from './neural'
import { Edges, Glow, Holo } from './parts'

/** About — a calm, wide neural lattice with a slowly turning holographic polyhedron. */
export function AboutEnv() {
  const mobile = isMobile()
  const opts = useMemo<NetOpts>(() => ({ seed: 21, count: mobile ? 60 : 120, place: fieldPlace(46, 24, 30, 4), k: 3, maxDist: 8, curve: 0.25, segs: 9 }), [mobile])
  const g = useRef<THREE.Group>(null)
  const geo = useMemo(() => new THREE.IcosahedronGeometry(4.2, 1), [])
  useFrame((_, dt) => {
    if (g.current) {
      g.current.rotation.y += dt * 0.08 * MOTION.value
      g.current.rotation.x += dt * 0.03 * MOTION.value
    }
  })
  return (
    <Env z={ENV.about} range={110}>
      <Neural opts={opts} amp={0.7} colA="#4aa8ff" colB="#38e1ff" base={0.28} />
      <group ref={g} position={[11, 1, -8]}>
        <mesh geometry={geo}>
          <Holo color="#4aa8ff" pow={2} opacity={0.4} />
        </mesh>
        <Edges geometry={geo} color="#4aa8ff" k={0.9} opacity={0.55} />
        <mesh scale={0.7}>
          <icosahedronGeometry args={[1, 1]} />
          <Glow color="#9fd6ff" k={2.6} />
        </mesh>
      </group>
    </Env>
  )
}

/** Experience — a tunnel of gates the camera travels through, ending at a bright “now” gate. */
export function ExperienceEnv() {
  const mobile = isMobile()
  const opts = useMemo<NetOpts>(() => ({ seed: 33, count: mobile ? 40 : 80, place: fieldPlace(40, 20, 34, 5), k: 3, maxDist: 8, curve: 0.25, segs: 9 }), [mobile])
  const gates = useRef<(THREE.Group | null)[]>([])
  useFrame(({ clock }) => {
    gates.current.forEach((g, i) => {
      if (g) g.rotation.z = clock.elapsedTime * MOTION.value * (0.06 + i * 0.015) * (i % 2 ? -1 : 1)
    })
  })
  const N = 6
  return (
    <Env z={ENV.experience} range={110}>
      <Neural opts={opts} amp={0.6} colA="#5a8cff" colB="#9a7cff" base={0.26} />
      {Array.from({ length: N }, (_, i) => {
        const last = i === N - 1
        return (
          <group key={i} position={[8 - i * 0.6, 0, -2 - i * 7]} ref={(g) => { gates.current[i] = g }}>
            <mesh>
              <torusGeometry args={[4 + i * 0.35, last ? 0.07 : 0.025, 8, 8 + i * 2]} />
              <Glow color={last ? '#9fe6ff' : '#6a8cff'} k={last ? 3.6 : 1.5 - i * 0.1} />
            </mesh>
            <mesh>
              <torusGeometry args={[3.6 + i * 0.3, 0.012, 6, 64]} />
              <Glow color="#9a7cff" k={0.9} />
            </mesh>
          </group>
        )
      })}
    </Env>
  )
}

/** Skills — floating holographic crystals arranged around a luminous lattice spine. */
export function SkillsEnv() {
  const mobile = isMobile()
  const items = useMemo(() => {
    const r = mulberry32(55)
    return Array.from({ length: mobile ? 14 : 26 }, (_, i) => ({
      pos: [(r() - 0.5) * 50, (r() - 0.5) * 22, -8 - r() * 30] as [number, number, number],
      s: 0.4 + r() * 1.1,
      kind: i % 3,
      c: ['#38e1ff', '#5a8cff', '#9a7cff', '#34e0b0'][i % 4],
      sp: 0.05 + r() * 0.2,
    }))
  }, [mobile])
  const geos = useMemo(() => [new THREE.OctahedronGeometry(1, 0), new THREE.IcosahedronGeometry(1, 0), new THREE.BoxGeometry(1.2, 1.2, 1.2)], [])
  const refs = useRef<(THREE.Group | null)[]>([])
  const opts = useMemo<NetOpts>(() => ({ seed: 44, count: mobile ? 36 : 70, place: fieldPlace(40, 20, 30, 5), k: 3, maxDist: 8, curve: 0.25, segs: 8 }), [mobile])
  useFrame(({ clock }) => {
    refs.current.forEach((g, i) => {
      if (!g) return
      g.rotation.x = clock.elapsedTime * MOTION.value * items[i].sp
      g.rotation.y = clock.elapsedTime * MOTION.value * items[i].sp * 1.3
    })
  })
  return (
    <Env z={ENV.skills} range={110}>
      <Neural opts={opts} amp={0.6} colA="#38e1ff" colB="#5a8cff" base={0.26} />
      {items.map((it, i) => (
        <group key={i} position={it.pos} scale={it.s} ref={(g) => { refs.current[i] = g }}>
          <mesh geometry={geos[it.kind]}>
            <Holo color={it.c} pow={1.5} opacity={0.3} />
          </mesh>
          <Edges geometry={geos[it.kind]} color={it.c} k={0.8} opacity={0.4} />
        </group>
      ))}
    </Env>
  )
}

/** Education — a quiet ring of archive slabs, slowly turning. */
export function EducationEnv() {
  const mobile = isMobile()
  const g = useRef<THREE.Group>(null)
  const m = useMemo(() => panelMat('#7aa8ff'), [])
  const opts = useMemo<NetOpts>(() => ({ seed: 66, count: mobile ? 36 : 70, place: fieldPlace(44, 22, 30, 5), k: 3, maxDist: 8, curve: 0.25, segs: 8 }), [mobile])
  useFrame((_, dt) => {
    if (g.current) g.current.rotation.y += dt * 0.05 * MOTION.value
  })
  const N = 14
  return (
    <Env z={ENV.education} range={110}>
      <Neural opts={opts} amp={0.6} colA="#7aa8ff" colB="#38e1ff" base={0.24} />
      <group ref={g} position={[17, 0, -16]}>
        {Array.from({ length: N }, (_, i) => {
          const a = (i / N) * Math.PI * 2
          return (
            <mesh key={i} position={[Math.cos(a) * 7, Math.sin(i * 1.7) * 1.2, Math.sin(a) * 7]} rotation={[0, -a + Math.PI / 2, 0]} material={m}>
              <planeGeometry args={[2.2, 3.2 + (i % 3)]} />
            </mesh>
          )
        })}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[7, 0.02, 8, 120]} />
          <Glow color="#7aa8ff" k={1.6} />
        </mesh>
      </group>
    </Env>
  )
}
