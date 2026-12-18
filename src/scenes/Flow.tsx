import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { scratch } from '../lib/three-utils'
import { ENV, hdr, mulberry32 } from '../lib/world'
import Env from './Env'
import { MOTION, gridMat, panelMat } from './materials'
import { CloudShape, DbStack, ProcessNode, PulseDisc, StorageBlock } from './models'
import { Conduit, Edges, EnvLight, FlowParticles, Glow, Holo, Interactive, Packets, useAct } from './parts'

export const FLOW_X = [-24, -12, 0, 12, 24]
const FLOW_Y = [0, 1.5, 3, 1.5, 0]
const C = { sources: '#4f9bff', ingestion: '#38e1ff', processing: '#8b7bff', storage: '#34e0b0', consumption: '#ffd25a' }

function Sources() {
  return (
    <group>
      {[[-1.2, 0.8, 0], [1.1, 0.5, 0.6], [0, -0.9, -0.5]].map(([x, y, z], i) => (
        <group key={i} position={[x, y, z]}>
          <DbStack color={C.sources} s={0.75} />
        </group>
      ))}
      <mesh position={[2.2, -0.4, 0.6]} scale={0.9}>
        <CloudShape color="#7aa8ff" s={0.7} />
      </mesh>
    </group>
  )
}
function Ingestion() {
  const g = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (g.current) g.current.rotation.x += dt * 0.5 * MOTION.value
  })
  return (
    <group>
      <group rotation={[0, 0, -Math.PI / 2]}>
        <mesh>
          <coneGeometry args={[1.9, 3.4, 40, 1, true]} />
          <Holo color={C.ingestion} pow={1.2} opacity={0.9} />
        </mesh>
      </group>
      <group ref={g}>
        {[0.2, 0.9, 1.6].map((x, i) => (
          <mesh key={i} position={[1.4 - x * 1.3, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[1.5 - i * 0.4, 0.025, 8, 60]} />
            <Glow color={C.ingestion} k={2.6} />
          </mesh>
        ))}
      </group>
      <FlowParticles from={[-3, 0, 0]} to={[2.2, 0, 0]} color={C.ingestion} count={70} spread={1.8} converge={0.8} speed={0.28} size={8} />
    </group>
  )
}
function Processing() {
  const g = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (g.current) g.current.rotation.y += dt * 0.4 * MOTION.value
  })
  return (
    <group>
      <group ref={g}>
        {Array.from({ length: 6 }, (_, i) => {
          const a = (i / 6) * Math.PI * 2
          return (
            <group key={i} position={[Math.cos(a) * 1.9, Math.sin(i * 2) * 0.5, Math.sin(a) * 1.9]}>
              <ProcessNode color={i % 2 ? C.processing : '#5a8cff'} s={0.55} />
            </group>
          )
        })}
      </group>
      <ProcessNode color={C.processing} s={1.3} />
    </group>
  )
}
function Storage() {
  const geo = useMemo(() => new THREE.CylinderGeometry(2, 2, 0.35, 28), [])
  return (
    <group>
      {[-1, -0.35, 0.3, 0.95].map((y, i) => (
        <group key={i} position={[0, y, 0]} scale={1 - i * 0.08}>
          <mesh geometry={geo}>
            <Holo color={C.storage} pow={1.4} opacity={0.85} />
          </mesh>
          <Edges geometry={geo} color={C.storage} k={1.2} opacity={0.7} />
        </group>
      ))}
      <group position={[0, 2, 0]}>
        <StorageBlock color={C.storage} s={0.6} />
      </group>
    </group>
  )
}
function Consumption() {
  const act = useAct()
  const m = useMemo(() => panelMat(C.consumption, act), [act])
  const bars = useRef<THREE.InstancedMesh>(null)
  const N = 7
  useFrame(({ clock }) => {
    const mesh = bars.current
    if (!mesh) return
    const t = clock.elapsedTime * MOTION.value
    const { m: tmp, p, q, s } = scratch
    for (let i = 0; i < N; i++) {
      const h = 0.5 + (0.5 + 0.5 * Math.sin(t * 0.8 + i * 1.3)) * 1.4
      tmp.compose(p.set(-1.2 + i * 0.4, -1.3 + h / 2, 1.2), q, s.set(0.22, h, 0.22))
      mesh.setMatrixAt(i, tmp)
    }
    mesh.instanceMatrix.needsUpdate = true
  })
  return (
    <group>
      {[[0, 0.7, 0, 3.2, 2], [-2.2, -0.2, -0.6, 1.8, 1.3], [2.2, -0.2, -0.6, 1.8, 1.3]].map(([x, y, z, w, h], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[0, x * -0.15, 0]} material={m}>
          <planeGeometry args={[w, h]} />
        </mesh>
      ))}
      <instancedMesh ref={bars} args={[undefined, undefined, N]} frustumCulled={false}>
        <boxGeometry />
        <meshBasicMaterial color={hdr(C.consumption, 2.6)} toneMapped={false} />
      </instancedMesh>
    </group>
  )
}

const STAGES = [
  { id: 'sources', label: 'Source Systems', sub: 'Stage 01', node: <Sources /> },
  { id: 'ingestion', label: 'Data Ingestion', sub: 'Stage 02', node: <Ingestion /> },
  { id: 'processing', label: 'Data Processing', sub: 'Stage 03', node: <Processing /> },
  { id: 'storage', label: 'Data Storage', sub: 'Stage 04', node: <Storage /> },
  { id: 'consumption', label: 'Data Consumption', sub: 'Stage 05', node: <Consumption /> },
] as const

export default function FlowEnv() {
  const floor = useMemo(() => gridMat('#38e1ff', 3, 0.5), [])
  const curve = useMemo(() => new THREE.CatmullRomCurve3(FLOW_X.map((x, i) => new THREE.Vector3(x, FLOW_Y[i], 0)), false, 'catmullrom', 0.5), [])
  const gates = useMemo(() => {
    const r = mulberry32(3)
    return Array.from({ length: 12 }, (_, i) => ({ t: (i + 0.5) / 12, s: 0.8 + r() * 0.4 }))
  }, [])
  return (
    <>
      <Env z={ENV.flow} range={130}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -6, 0]} material={floor}>
          <planeGeometry args={[160, 80]} />
        </mesh>
        <PulseDisc radius={5} color="#38e1ff" rings={3} y={-5.9} />
        <Conduit curve={curve} colA="#4f9bff" colB="#ffd25a" radius={0.08} group="flow" ids={STAGES.map((s) => s.id)} speed={0.14} base={0.9} />
        <Packets curve={curve} count={22} color="#ffffff" size={0.2} speed={0.05} k={3.4} />
        {gates.map((g, i) => {
          const p = curve.getPointAt(g.t)
          const tan = curve.getTangentAt(g.t)
          const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan)
          return (
            <mesh key={i} position={p} quaternion={q}>
              <torusGeometry args={[1.7 * g.s, 0.018, 6, 48]} />
              <Glow color="#6aa8ff" k={1.5} />
            </mesh>
          )
        })}
        {STAGES.map((s, i) => (
          <Interactive key={s.id} group="flow" id={s.id} position={[FLOW_X[i], FLOW_Y[i], 0]} label={s.label} sub={s.sub} labelY={3.4} hit={3}>
            {s.node}
          </Interactive>
        ))}
      </Env>
      {FLOW_X.map((x, i) => (
        <EnvLight key={x} position={[x, FLOW_Y[i] + 4, ENV.flow + 6]} color={Object.values(C)[i]} intensity={240} z={ENV.flow} range={100} distance={26} />
      ))}
    </>
  )
}
