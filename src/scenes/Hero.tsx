import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { isMobile, pointer } from '../lib/env'
import { ENV, mulberry32 } from '../lib/world'
import Env from './Env'
import { MOTION, coreMat, dustMat } from './materials'
import { CloudShape, DbStack, ProcessNode, StorageBlock } from './models'
import { Neural, organismPlace, type NetOpts } from './neural'
import { EnvLight, Glow, Edges, Holo } from './parts'

function Orbiter({ radius, tilt, speed, phase, children }: { radius: number; tilt: number; speed: number; phase: number; children: React.ReactNode }) {
  const ring = useRef<THREE.Group>(null)
  const item = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    const a = clock.elapsedTime * speed * MOTION.value + phase
    if (item.current) {
      item.current.position.set(Math.cos(a) * radius, Math.sin(a * 2) * 0.35, Math.sin(a) * radius)
      item.current.rotation.y = -a
    }
    if (ring.current) ring.current.rotation.z = tilt
  })
  return (
    <group ref={ring} rotation={[0, 0, tilt]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius, 0.006, 6, 160]} />
        <Glow color="#6aa8ff" k={0.9} />
      </mesh>
      <group ref={item}>{children}</group>
    </group>
  )
}

/** Distant luminous galaxy disc — far background formation. */
function Galaxy({ mobile }: { mobile: boolean }) {
  const mat = useMemo(() => dustMat(new THREE.Vector3(1e6, 1e6, 1e6)), [])
  const geo = useMemo(() => {
    const n = mobile ? 2500 : 7000
    const r = mulberry32(41)
    const p = new Float32Array(n * 3)
    const seed = new Float32Array(n)
    const size = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      const arm = Math.floor(r() * 3)
      const d = Math.pow(r(), 0.6) * 70
      const ang = d * 0.09 + (arm * Math.PI * 2) / 3 + (r() - 0.5) * 0.55
      p[i * 3] = Math.cos(ang) * d
      p[i * 3 + 1] = (r() - 0.5) * 4 * (1 - d / 90)
      p[i * 3 + 2] = Math.sin(ang) * d
      seed[i] = r()
      size[i] = 0.5 + r() * 1.2
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(p, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    g.setAttribute('aSize', new THREE.BufferAttribute(size, 1))
    return g
  }, [mobile])
  // The galaxy is a fixed formation, not a camera-wrapped volume: neutralise wrap by following the camera in the box centre.
  useEffect(() => () => { geo.dispose(); mat.dispose() }, [geo, mat])
  const ref = useRef<THREE.Points>(null)
  useFrame(({ camera }) => {
    mat.uniforms.uCam.value.set(0, 0, 0)
    mat.uniforms.uBox.value.set(1e5, 1e5, 1e5)
    if (ref.current) ref.current.rotation.y += 0.0006 * MOTION.value
    void camera
  })
  return <points ref={ref} geometry={geo} material={mat} frustumCulled={false} position={[10, -6, -90]} rotation={[0.32, 0, 0.12]} />
}

function Floaters({ mobile }: { mobile: boolean }) {
  const items = useMemo(() => {
    const r = mulberry32(7)
    return Array.from({ length: mobile ? 8 : 16 }, (_, i) => {
      const a = r() * Math.PI * 2
      const d = 16 + r() * 26
      return { pos: [Math.cos(a) * d, (r() - 0.5) * 20, -14 - r() * 40 + Math.sin(a) * 6] as [number, number, number], kind: i % 4, s: 0.5 + r() * 1.1, sp: [r() * 0.15 + 0.03, r() * 0.15 + 0.03] as [number, number], c: ['#38e1ff', '#6c7cff', '#9a7cff', '#4fb0ff'][i % 4] }
    })
  }, [mobile])
  const refs = useRef<(THREE.Group | null)[]>([])
  useFrame((_, dt) => {
    refs.current.forEach((g, i) => {
      if (!g) return
      g.rotation.x += dt * items[i].sp[0] * MOTION.value
      g.rotation.y += dt * items[i].sp[1] * MOTION.value
    })
  })
  const geos = useMemo(() => [new THREE.IcosahedronGeometry(1, 0), new THREE.OctahedronGeometry(1, 0), new THREE.TorusGeometry(1, 0.2, 6, 5), new THREE.DodecahedronGeometry(1, 0)], [])
  return (
    <>
      {items.map((it, i) => (
        <group key={i} position={it.pos} scale={it.s} ref={(g) => { refs.current[i] = g }}>
          <mesh geometry={geos[it.kind]}>
            <Holo color={it.c} pow={1.6} opacity={0.4} />
          </mesh>
          <Edges geometry={geos[it.kind]} color={it.c} k={0.8} opacity={0.45} />
        </group>
      ))}
    </>
  )
}

export default function HeroEnv() {
  const mobile = isMobile()
  const org = useRef<THREE.Group>(null)
  const heart = useMemo(() => coreMat(), [])
  const opts = useMemo<NetOpts>(() => ({ seed: 11, count: mobile ? 90 : 170, place: organismPlace(2.2, 7.4), k: 3, maxDist: 4.6, curve: 0.22, segs: 10 }), [mobile])
  useFrame(({ clock }) => {
    const g = org.current
    if (!g) return
    const t = clock.elapsedTime * MOTION.value
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, t * 0.06 + pointer.sx * 0.55, 0.05)
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, pointer.sy * -0.25 + Math.sin(t * 0.2) * 0.05, 0.05)
    const s = 1 + Math.sin(t * 1.3) * 0.012
    g.scale.setScalar(s)
  })
  return (
    <>
    <Env z={ENV.hero} range={150}>
      <Galaxy mobile={mobile} />
      <Floaters mobile={mobile} />
      <group ref={org}>
        <Neural opts={opts} amp={0.55} colA="#38e1ff" colB="#8b7bff" base={0.36} />
        <mesh scale={1.55}>
          <icosahedronGeometry args={[1, 5]} />
          <primitive object={heart} attach="material" />
        </mesh>
        <mesh scale={0.52}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshBasicMaterial color={new THREE.Color('#cdf6ff').multiplyScalar(5)} toneMapped={false} transparent opacity={0.9} />
        </mesh>
        <Orbiter radius={4.1} tilt={0.35} speed={0.16} phase={0}>
          <DbStack color="#38e1ff" s={0.8} />
        </Orbiter>
        <Orbiter radius={5.1} tilt={-0.5} speed={0.12} phase={2.1}>
          <CloudShape color="#9a7cff" s={0.85} />
        </Orbiter>
        <Orbiter radius={6.2} tilt={0.9} speed={0.1} phase={4.2}>
          <StorageBlock color="#34e0b0" s={0.95} />
        </Orbiter>
        <Orbiter radius={4.8} tilt={-1.1} speed={0.14} phase={1.2}>
          <ProcessNode color="#4f8cff" s={0.9} />
        </Orbiter>
        <Orbiter radius={7} tilt={0.1} speed={0.08} phase={3.3}>
          <DbStack color="#6c7cff" s={0.7} />
        </Orbiter>
      </group>
    </Env>
    <EnvLight position={[4, 5, ENV.hero + 6]} color="#38e1ff" intensity={80} z={ENV.hero} />
    <EnvLight position={[-6, -3, ENV.hero + 4]} color="#8b5cf6" intensity={50} z={ENV.hero} />
    </>
  )
}
