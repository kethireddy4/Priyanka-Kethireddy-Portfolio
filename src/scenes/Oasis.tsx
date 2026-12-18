import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { isMobile } from '../lib/env'
import { scratch } from '../lib/three-utils'
import { ENV, hdr, mulberry32 } from '../lib/world'
import Env from './Env'
import { MOTION, gridMat, panelMat, scanMat, shaftMat } from './materials'
import { PulseDisc } from './models'
import { Conduit, Edges, EnvLight, FlowParticles, Glow, Holo, Interactive, Metal, Packets, useAct } from './parts'
import { OASIS_X } from './shots'

const Y_AXIS = new THREE.Vector3(0, 1, 0)
const Y0 = 0.55 // top surface of the platforms
const COL = { source: '#4f9bff', bronze: '#d98a3d', silver: '#b9d4f0', gold: '#ffc94a' }

/** Platform: octagonal industrial base with glowing rim and a rotating tick ring. */
function Platform({ color, rim, r = 5.4, tiers = 1 }: { color: string; rim: string; r?: number; tiers?: number }) {
  const ticks = useRef<THREE.InstancedMesh>(null)
  const ring = useRef<THREE.Group>(null)
  const base = useMemo(() => new THREE.CylinderGeometry(r, r + 0.5, 0.7, 8), [r])
  useFrame((_, dt) => {
    if (ring.current) ring.current.rotation.y += dt * 0.18 * MOTION.value
  })
  const N = 48
  const tmp = useMemo(() => {
    const out: THREE.Matrix4[] = []
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2
      out.push(new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(a) * (r - 0.55), 0, Math.sin(a) * (r - 0.55)), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -a, 0)), new THREE.Vector3(0.06, 0.04, i % 4 === 0 ? 0.5 : 0.22)))
    }
    return out
  }, [r])
  return (
    <group>
      {Array.from({ length: tiers }, (_, t) => (
        <mesh key={t} position={[0, -0.35 + t * 0.001, 0]} castShadow receiveShadow geometry={base}>
          <Metal color={color} roughness={0.28} metalness={0.95} env={1.8} />
        </mesh>
      ))}
      <Edges geometry={base} color={rim} k={2} />
      <mesh position={[0, 0.005, 0]} rotation={[0, Math.PI / 8, 0]}>
        <cylinderGeometry args={[r - 0.35, r - 0.35, 0.02, 8]} />
        <meshStandardMaterial color="#05070d" roughness={0.5} metalness={0.9} />
      </mesh>
      <group ref={ring} position={[0, 0.05, 0]}>
        <instancedMesh
          ref={(m) => {
            if (m && !ticks.current) {
              ticks.current = m
              tmp.forEach((mat, i) => m.setMatrixAt(i, mat))
              m.instanceMatrix.needsUpdate = true
            }
          }}
          args={[undefined, undefined, N]}
          frustumCulled={false}
        >
          <boxGeometry />
          <meshBasicMaterial color={hdr(rim, 2.4)} toneMapped={false} />
        </instancedMesh>
      </group>
    </group>
  )
}

function Tower({ x, z, w, h }: { x: number; z: number; w: number; h: number }) {
  const geo = useMemo(() => new THREE.BoxGeometry(w, h, w), [w, h])
  return (
    <group position={[x, h / 2 - 1.5, z]}>
      <mesh geometry={geo}>
        <Holo color={COL.source} pow={1.1} opacity={2} />
      </mesh>
      <Edges geometry={geo} color="#7ab8ff" k={2.2} />
      <mesh scale={[0.07, h * 0.85, 0.07]} position={[w / 2 + 0.01, 0, 0]}>
        <boxGeometry />
        <Glow color="#9fd0ff" k={3.4} />
      </mesh>
    </group>
  )
}

/* ─────────────── STAGE 1 — LIMS SOURCE ─────────────── */
function SourceStage() {
  const act = useAct()
  const g = useRef<THREE.Group>(null)
  const pm = useMemo(() => panelMat(COL.source, act), [act])
  const orbit = useRef<THREE.Group>(null)
  const shaft = useMemo(() => shaftMat(COL.source, 0.7), [])
  useFrame(({ clock }, dt) => {
    if (g.current) g.current.position.y = 3.6 + Math.sin(clock.elapsedTime * MOTION.value * 0.8) * 0.25
    if (orbit.current) orbit.current.rotation.y += dt * 0.25 * MOTION.value
  })
  const towers: [number, number, number, number][] = [[0, 0, 1.3, 3.4], [-1.5, -0.3, 1, 2.2], [1.5, 0.3, 1, 2.6], [-0.4, 1.6, 0.9, 1.8], [0.6, -1.6, 0.9, 2]]
  return (
    <group>
      <Platform color="#1a2a4a" rim={COL.source} r={5} />
      <mesh position={[0, 6.4, 0]} material={shaft}>
        <coneGeometry args={[3.6, 11, 36, 1, true]} />
      </mesh>
      <group ref={g} position={[0, 3.6, 0]}>
        {towers.map(([x, z, w, h], i) => (
          <Tower key={i} x={x} z={z} w={w} h={h} />
        ))}
        <group ref={orbit}>
          {[0, 1, 2].map((i) => {
            const a = (i / 3) * Math.PI * 2
            return (
              <mesh key={i} position={[Math.cos(a) * 3.2, 0.3 + i * 0.5, Math.sin(a) * 3.2]} rotation={[0, -a + Math.PI / 2, 0]} material={pm}>
                <planeGeometry args={[1.7, 1.15]} />
              </mesh>
            )
          })}
        </group>
      </group>
      <FlowParticles from={[0, 2.6, 0]} to={[5.6, 1.5, 0]} color={COL.source} count={50} spread={1.4} converge={0.7} speed={0.22} size={8} />
    </group>
  )
}

/* ─────────────── STAGE 2 — BRONZE ─────────────── */
function BronzeStage() {
  const act = useAct()
  const raw = useRef<THREE.InstancedMesh>(null)
  const r = useMemo(() => mulberry32(5), [])
  const crates = useMemo(() => {
    const out: { p: [number, number, number]; s: [number, number, number]; ry: number }[] = []
    for (let i = 0; i < 6; i++) out.push({ p: [-2.8 + (i % 3) * 2.8, 0.55 + 0.5, -2.1 + Math.floor(i / 3) * 4.2], s: [1.9, 1, 1.9], ry: (r() - 0.5) * 0.2 })
    return out
  }, [r])
  const pile = useMemo(() => {
    const rr = mulberry32(9)
    return Array.from({ length: 22 }, () => ({ p: new THREE.Vector3((rr() - 0.5) * 3.2, 0.7 + rr() * 0.9, (rr() - 0.5) * 3.2), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rr() * 3, rr() * 3, rr() * 3)), s: 0.2 + rr() * 0.32 }))
  }, [])
  const shaft = useMemo(() => shaftMat('#ff9a3c', 0.8), [])
  return (
    <group>
      <Platform color="#7a4a1c" rim="#ff9a3c" r={5.8} />
      <PulseDisc radius={3.3} color="#ff9a3c" rings={3} y={Y0 + 0.02} active={act} />
      {crates.map((c, i) => (
        <group key={i} position={c.p} rotation={[0, c.ry, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={c.s} />
            <Metal color="#a8672a" roughness={0.34} glow={0.14} emissive="#ff7a1a" env={1.6} />
          </mesh>
          <mesh position={[0, 0.5, 0]} scale={[c.s[0] * 1.02, 0.03, c.s[2] * 1.02]}>
            <boxGeometry />
            <Glow color="#ffa24a" k={2.4} />
          </mesh>
        </group>
      ))}
      <instancedMesh
        ref={(m) => {
          if (m && !raw.current) {
            raw.current = m
            pile.forEach((it, i) => m.setMatrixAt(i, new THREE.Matrix4().compose(it.p, it.q, new THREE.Vector3(it.s, it.s, it.s))))
            m.instanceMatrix.needsUpdate = true
          }
        }}
        args={[undefined, undefined, pile.length]}
        castShadow
        frustumCulled={false}
      >
        <boxGeometry />
        <Metal color="#c98a4a" roughness={0.45} glow={0.5} emissive="#ff8a2a" />
      </instancedMesh>
      <FlowParticles from={[-2, 9, 0]} to={[0, Y0 + 0.4, 0]} color="#ffa24a" count={110} spread={3.2} converge={0.75} speed={0.2} size={9} />
      <mesh position={[0, 6.4, 0]} material={shaft}>
        <coneGeometry args={[3.2, 11, 32, 1, true]} />
      </mesh>
    </group>
  )
}

/* ─────────────── STAGE 3 — SILVER ─────────────── */
function SilverStage() {
  const act = useAct()
  const grid = useRef<THREE.InstancedMesh>(null)
  const scan = useRef<THREE.Mesh>(null)
  const rings = useRef<(THREE.Group | null)[]>([])
  const sm = useMemo(() => scanMat('#9fd0ff'), [])
  const N = 5
  const col = useMemo(() => new THREE.Color(), [])
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime * MOTION.value
    const m = grid.current
    if (m) {
      const { m: tmp, p, q, s } = scratch
      const sx = Math.sin(t * 0.55) * 2.4
      let i = 0
      for (let x = 0; x < N; x++)
        for (let z = 0; z < N; z++) {
          const px = (x - 2) * 1.05
          const pz = (z - 2) * 1.05
          const h = 0.45 + 0.28 * Math.sin(t * 0.9 + x * 0.8 + z * 0.6) + act.value * 0.12
          const hit = Math.max(0, 1 - Math.abs(px - sx) * 1.1)
          tmp.compose(p.set(px, Y0 + h / 2, pz), q, s.set(0.82, h, 0.82))
          m.setMatrixAt(i, tmp)
          col.set('#a9c4e6').multiplyScalar(0.55 + hit * 2.4)
          m.setColorAt(i, col)
          i++
        }
      m.instanceMatrix.needsUpdate = true
      if (m.instanceColor) m.instanceColor.needsUpdate = true
    }
    if (scan.current) scan.current.position.x = Math.sin(t * 0.55) * 2.4
    rings.current.forEach((g, i) => {
      if (g) g.rotation.y += dt * (0.8 + i * 0.3) * MOTION.value
    })
  })
  const shaft = useMemo(() => shaftMat('#9fd0ff', 0.75), [])
  return (
    <group>
      <Platform color="#8fa6c4" rim="#9fd0ff" r={5.4} />
      <instancedMesh ref={grid} args={[undefined, undefined, N * N]} castShadow receiveShadow frustumCulled={false}>
        <boxGeometry />
        <meshStandardMaterial metalness={0.95} roughness={0.18} envMapIntensity={2.2} />
      </instancedMesh>
      <mesh ref={scan} position={[0, Y0 + 1.6, 0]} rotation={[0, Math.PI / 2, 0]} material={sm}>
        <planeGeometry args={[5.6, 3.2]} />
      </mesh>
      {[[-4.2, -4.2], [4.2, -4.2], [-4.2, 4.2], [4.2, 4.2]].map(([x, z], i) => (
        <group key={i} position={[x, Y0, z]}>
          <mesh position={[0, 0.5, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.16, 1, 10]} />
            <Metal color="#9fb6d4" roughness={0.25} />
          </mesh>
          <group position={[0, 1.2, 0]} ref={(g) => { rings.current[i] = g }}>
            <mesh rotation={[Math.PI / 2.4, 0, 0]}>
              <torusGeometry args={[0.38, 0.025, 8, 48]} />
              <Glow color="#9fd0ff" k={3} />
            </mesh>
            <mesh scale={0.1}>
              <sphereGeometry />
              <Glow color="#ffffff" k={4} />
            </mesh>
          </group>
        </group>
      ))}
      <mesh position={[0, 6.4, 0]} material={shaft}>
        <coneGeometry args={[3.4, 11, 32, 1, true]} />
      </mesh>
      <FlowParticles from={[0, Y0 + 0.6, 0]} to={[0, 5.2, 0]} color="#bcd9ff" count={36} spread={2.2} converge={0.2} speed={0.12} size={5} />
    </group>
  )
}

/* ─────────────── STAGE 4 — GOLD ─────────────── */
function GoldStage() {
  const act = useAct()
  const bars = useRef<THREE.InstancedMesh>(null)
  const halo = useRef<THREE.Mesh>(null)
  const shaft = useMemo(() => shaftMat('#ffc94a', 1), [])
  const N = 9
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * MOTION.value
    const m = bars.current
    if (m) {
      const tmp = scratch.m
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2
        const h = 0.9 + (0.5 + 0.5 * Math.sin(t * 0.8 + i * 1.7)) * 1.5 + act.value * 0.4
        tmp.compose(scratch.p.set(Math.cos(a) * 3.7, 4.2 + h / 2, Math.sin(a) * 3.7), scratch.q.setFromAxisAngle(Y_AXIS, -a), scratch.s.set(0.34, h, 0.12))
        m.setMatrixAt(i, tmp)
      }
      m.instanceMatrix.needsUpdate = true
    }
    if (halo.current) halo.current.rotation.z = t * 0.5
  })
  return (
    <group>
      <Platform color="#b8872a" rim="#ffd25a" r={6} tiers={1} />
      {[[4.6, 0.5], [3.4, 1.0], [2.3, 1.5]].map(([r, y], i) => (
        <mesh key={i} position={[0, Y0 + y - 0.25, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[r, r + 0.25, 0.5, 8]} />
          <Metal color="#e0a93a" roughness={0.2} glow={0.12} emissive="#ffae1a" env={2.4} />
        </mesh>
      ))}
      <mesh position={[0, Y0 + 3.4, 0]} castShadow>
        <cylinderGeometry args={[0.28, 0.95, 4.4, 4]} />
        <Metal color="#f2bb4a" roughness={0.15} glow={0.55} emissive="#ffb21a" env={2.8} />
      </mesh>
      <mesh ref={halo} position={[0, Y0 + 5.9, 0]} rotation={[Math.PI / 2.4, 0, 0]}>
        <torusGeometry args={[1.1, 0.04, 10, 64]} />
        <Glow color="#ffd25a" k={4} />
      </mesh>
      <instancedMesh ref={bars} args={[undefined, undefined, N]} frustumCulled={false}>
        <boxGeometry />
        <meshBasicMaterial color={hdr('#ffc94a', 2.6)} toneMapped={false} transparent opacity={0.85} />
      </instancedMesh>
      <mesh position={[0, Y0 + 4.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.7, 0.012, 6, 100]} />
        <Glow color="#ffd25a" k={1.6} />
      </mesh>
      <mesh position={[0, 6.4, 0]} material={shaft}>
        <coneGeometry args={[3.6, 11, 36, 1, true]} />
      </mesh>
      <FlowParticles from={[0, Y0 + 0.4, 0]} to={[0, 9.5, 0]} color="#ffd25a" count={90} spread={2.6} converge={0.6} speed={0.14} size={8} spin={1.2} />
    </group>
  )
}

/* ─────────────── Facility shell ─────────────── */
function Facility({ mobile }: { mobile: boolean }) {
  const floorGrid = useMemo(() => gridMat('#5a8cff', 2.5, 0.8), [])
  const beams = useMemo(() => [-8, 0, 8], [])
  const pylons = useMemo(() => Array.from({ length: mobile ? 9 : 15 }, (_, i) => -39 + i * (78 / (mobile ? 8 : 14))), [mobile])
  const zoneColor = (x: number) => (x < -14 ? COL.source : x < 0 ? '#ff9a3c' : x < 14 ? '#9fd0ff' : '#ffc94a')
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, -0.01, 0]}>
        <planeGeometry args={[220, 120]} />
        <meshStandardMaterial color="#070a12" roughness={0.32} metalness={0.85} envMapIntensity={0.8} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} material={floorGrid}>
        <planeGeometry args={[220, 120]} />
      </mesh>
      {beams.map((z) => (
        <group key={z} position={[0, 12.5, z]}>
          <mesh castShadow>
            <boxGeometry args={[80, 0.6, 0.6]} />
            <Metal color="#10192c" roughness={0.4} metalness={0.9} />
          </mesh>
          {Array.from({ length: 9 }, (_, i) => (
            <mesh key={i} position={[-32 + i * 8, -0.5, 0]} scale={[3, 0.06, 0.18]}>
              <boxGeometry />
              <Glow color="#bcd4ff" k={2.6} />
            </mesh>
          ))}
        </group>
      ))}
      {[-38, 38].map((x) => (
        <mesh key={x} position={[x, 6.25, 0]} castShadow>
          <boxGeometry args={[0.7, 12.5, 18]} />
          <Metal color="#0e1626" roughness={0.45} />
        </mesh>
      ))}
      {pylons.map((x, i) => (
        <group key={i} position={[x, 0, -16]}>
          <mesh position={[0, 8, 0]} castShadow>
            <boxGeometry args={[1.6, 16, 1.6]} />
            <Metal color="#0d1424" roughness={0.38} metalness={0.9} />
          </mesh>
          <mesh position={[0, 8, 0.82]} scale={[0.14, 14, 0.04]}>
            <boxGeometry />
            <Glow color={zoneColor(x)} k={2.2 + (i % 3) * 0.4} />
          </mesh>
        </group>
      ))}
      {[-14, 0, 14].map((x) => (
        <mesh key={x} position={[x, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.06, 70]} />
          <meshBasicMaterial color={hdr('#3a5a9a', 1.4)} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

export default function OasisEnv() {
  const mobile = isMobile()
  const X = OASIS_X
  const curves = useMemo(
    () =>
      [0, 1, 2].map((i) => {
        const a = new THREE.Vector3(X[i] + 5.2, 1.6, 0)
        const b = new THREE.Vector3(X[i + 1] - 5.2, 1.6, 0)
        const mid = a.clone().add(b).multiplyScalar(0.5).add(new THREE.Vector3(0, 2.4, 0))
        return new THREE.QuadraticBezierCurve3(a, mid, b)
      }),
    [X],
  )
  const ids = [['source', 'bronze'], ['bronze', 'silver'], ['silver', 'gold']]
  const pairs: [string, string][] = [[COL.source, COL.bronze], [COL.bronze, COL.silver], [COL.silver, COL.gold]]
  const stages = [
    { id: 'source', label: 'LIMS SOURCE', sub: 'Source system', n: <SourceStage /> },
    { id: 'bronze', label: 'BRONZE', sub: 'Raw data layer', n: <BronzeStage /> },
    { id: 'silver', label: 'SILVER', sub: 'Intermediate layer', n: <SilverStage /> },
    { id: 'gold', label: 'GOLD', sub: 'Curated layer', n: <GoldStage /> },
  ]
  return (
    <>
      <Env z={ENV.oasis} range={130}>
        <Facility mobile={mobile} />
        {curves.map((c, i) => (
          <group key={i}>
            <Conduit curve={c} colA={pairs[i][0]} colB={pairs[i][1]} radius={0.11} group="oasis" ids={ids[i]} speed={0.22} base={0.9} />
            <Packets curve={c} count={7} color={pairs[i][1]} size={0.24} speed={0.1} />
          </group>
        ))}
        {stages.map((s, i) => (
          <Interactive key={s.id} group="oasis" id={s.id} position={[X[i], 0, 0]} label={s.label} sub={s.sub} labelY={9.4} hit={6.2}>
            {s.n}
          </Interactive>
        ))}
      </Env>
      <EnvLight position={[-21, 9, ENV.oasis + 6]} color="#6aa8ff" intensity={420} z={ENV.oasis} range={90} distance={34} />
      <EnvLight position={[-7, 9, ENV.oasis + 6]} color="#ff8a2a" intensity={520} z={ENV.oasis} range={90} distance={34} />
      <EnvLight position={[7, 9, ENV.oasis + 6]} color="#a8c8ff" intensity={460} z={ENV.oasis} range={90} distance={34} />
      <EnvLight position={[21, 9, ENV.oasis + 6]} color="#ffc23a" intensity={560} z={ENV.oasis} range={90} distance={34} />
    </>
  )
}
