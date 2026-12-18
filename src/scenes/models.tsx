import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { scratch } from '../lib/three-utils'
import { hdr } from '../lib/world'
import { MOTION, coreMat, panelMat, pulseMat, waveMat } from './materials'
import { Edges, Glow, Holo, Metal, useAct } from './parts'

const useSpin = (ref: React.RefObject<THREE.Object3D | null>, sx: number, sy: number, sz = 0) =>
  useFrame((_, dt) => {
    if (!ref.current) return
    ref.current.rotation.x += dt * sx * MOTION.value
    ref.current.rotation.y += dt * sy * MOTION.value
    ref.current.rotation.z += dt * sz * MOTION.value
  })

const Ring = ({ r, t = 0.02, color, k = 2.4, rot = [0, 0, 0] as [number, number, number] }: { r: number; t?: number; color: string; k?: number; rot?: [number, number, number] }) => (
  <mesh rotation={rot}>
    <torusGeometry args={[r, t, 8, 72]} />
    <Glow color={color} k={k} />
  </mesh>
)

/* ───────────── Generic data objects (Hero orbiters, Flow) ───────────── */
export function DbStack({ color = '#38e1ff', s = 1 }: { color?: string; s?: number }) {
  return (
    <group scale={s}>
      {[-0.4, 0, 0.4].map((y) => (
        <group key={y} position={[0, y, 0]}>
          <mesh>
            <cylinderGeometry args={[0.62, 0.62, 0.3, 28]} />
            <Holo color={color} pow={1.6} />
          </mesh>
          <Ring r={0.63} t={0.014} color={color} rot={[Math.PI / 2, 0, 0]} />
        </group>
      ))}
    </group>
  )
}

export function CloudShape({ color = '#8b7bff', s = 1 }: { color?: string; s?: number }) {
  return (
    <group scale={s}>
      {([[-0.55, -0.1, 0.45], [0, 0.2, 0.62], [0.58, -0.08, 0.46], [0.05, -0.18, 0.5]] as [number, number, number][]).map(([x, y, r], i) => (
        <mesh key={i} position={[x, y, 0]}>
          <sphereGeometry args={[r, 28, 20]} />
          <Holo color={color} pow={1.8} opacity={0.85} />
        </mesh>
      ))}
      <mesh position={[0, 0, 0]} scale={[1.1, 0.45, 0.5]}>
        <sphereGeometry args={[0.3, 16, 12]} />
        <Glow color={color} k={3} />
      </mesh>
    </group>
  )
}

export function StorageBlock({ color = '#34e0b0', s = 1 }: { color?: string; s?: number }) {
  const geo = useMemo(() => new THREE.BoxGeometry(1.1, 1.1, 1.1), [])
  const inner = useRef<THREE.Group>(null)
  useSpin(inner, 0.5, 0.7)
  return (
    <group scale={s}>
      <mesh geometry={geo}>
        <Holo color={color} pow={1.4} opacity={0.8} />
      </mesh>
      <Edges geometry={geo} color={color} k={1.8} />
      <group ref={inner}>
        <mesh scale={0.42}>
          <boxGeometry />
          <Glow color={color} k={3.2} />
        </mesh>
      </group>
    </group>
  )
}

export function ProcessNode({ color = '#4f8cff', s = 1 }: { color?: string; s?: number }) {
  const orb = useRef<THREE.Group>(null)
  useSpin(orb, 0, 1.2, 0.5)
  return (
    <group scale={s}>
      <mesh>
        <octahedronGeometry args={[0.55, 0]} />
        <Holo color={color} pow={1.3} />
      </mesh>
      <Ring r={0.95} color={color} rot={[Math.PI / 2.4, 0, 0]} />
      <group ref={orb}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[Math.cos((i * Math.PI * 2) / 3) * 0.95, 0, Math.sin((i * Math.PI * 2) / 3) * 0.95]} scale={0.1}>
            <sphereGeometry />
            <Glow color="#ffffff" k={4} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

/* ───────────── VEDA service models ───────────── */
export function Globe({ color = '#8b7bff' }: { color?: string }) {
  const g = useRef<THREE.Group>(null)
  useSpin(g, 0, 0.5)
  return (
    <group>
      <mesh>
        <sphereGeometry args={[0.8, 32, 24]} />
        <Holo color={color} pow={1.5} opacity={0.8} />
      </mesh>
      <group ref={g}>
        <Ring r={0.86} color={color} />
        <Ring r={0.86} color={color} rot={[Math.PI / 2, 0, 0]} />
        <Ring r={0.86} color={color} rot={[0, Math.PI / 2, 0]} />
      </group>
      <mesh scale={0.16}>
        <sphereGeometry />
        <Glow color="#ffffff" k={4} />
      </mesh>
    </group>
  )
}

export function CdnHub({ color = '#7a8cff' }: { color?: string }) {
  const g = useRef<THREE.Group>(null)
  useSpin(g, 0.1, 0.5)
  return (
    <group>
      <mesh scale={0.34}>
        <icosahedronGeometry args={[1, 1]} />
        <Glow color={color} k={3} />
      </mesh>
      <group ref={g}>
        {Array.from({ length: 7 }, (_, i) => {
          const a = (i / 7) * Math.PI * 2
          const v = new THREE.Vector3(Math.cos(a) * 1.1, Math.sin(i * 2.3) * 0.55, Math.sin(a) * 1.1)
          return (
            <group key={i}>
              <mesh position={v} scale={0.15}>
                <sphereGeometry />
                <Glow color="#bcd4ff" k={3} />
              </mesh>
              <mesh position={v.clone().multiplyScalar(0.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize())} scale={[1, v.length(), 1]}>
                <cylinderGeometry args={[0.012, 0.012, 1, 6]} />
                <Glow color={color} k={2} />
              </mesh>
            </group>
          )
        })}
      </group>
      <mesh>
        <sphereGeometry args={[1.2, 24, 16]} />
        <Holo color={color} pow={2.4} opacity={0.5} />
      </mesh>
    </group>
  )
}

const shieldShape = (() => {
  const s = new THREE.Shape()
  s.moveTo(0, 1.1)
  s.bezierCurveTo(0.55, 0.95, 0.9, 0.95, 0.9, 0.95)
  s.lineTo(0.9, 0.1)
  s.bezierCurveTo(0.9, -0.55, 0.4, -0.95, 0, -1.2)
  s.bezierCurveTo(-0.4, -0.95, -0.9, -0.55, -0.9, 0.1)
  s.lineTo(-0.9, 0.95)
  s.bezierCurveTo(-0.9, 0.95, -0.55, 0.95, 0, 1.1)
  return s
})()
export function Shield({ color = '#ff7ab8' }: { color?: string }) {
  const geo = useMemo(() => new THREE.ExtrudeGeometry(shieldShape, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2, curveSegments: 20 }), [])
  const g = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (g.current) g.current.rotation.y = Math.sin(clock.elapsedTime * 0.5 * MOTION.value) * 0.45
  })
  return (
    <group ref={g}>
      <mesh geometry={geo} position={[0, 0, -0.11]}>
        <Holo color={color} pow={1.2} />
      </mesh>
      <Edges geometry={geo} color={color} k={1.6} />
      <mesh position={[0, 0.05, 0.2]} scale={0.3}>
        <octahedronGeometry />
        <Glow color={color} k={3.4} />
      </mesh>
    </group>
  )
}

export function Certificate({ color = '#ff9ad0' }: { color?: string }) {
  const act = useAct()
  const m = useMemo(() => panelMat(color, act), [color, act])
  const seal = useRef<THREE.Group>(null)
  useSpin(seal, 0, 0, 0.6)
  return (
    <group rotation={[0, -0.25, 0]}>
      <mesh>
        <planeGeometry args={[1.9, 1.3]} />
        <primitive object={m} attach="material" />
      </mesh>
      <group ref={seal} position={[0.55, -0.3, 0.02]}>
        <Ring r={0.26} t={0.025} color={color} k={3} />
        <mesh scale={0.1}>
          <circleGeometry />
          <Glow color={color} k={3.6} />
        </mesh>
      </group>
    </group>
  )
}

export function LoadBalancer({ color = '#38e1ff' }: { color?: string }) {
  const g = useRef<THREE.Group>(null)
  useSpin(g, 0, 0.35)
  return (
    <group>
      <mesh>
        <octahedronGeometry args={[0.6, 0]} />
        <Holo color={color} pow={1.3} />
      </mesh>
      <group ref={g}>
        {[-1, 0, 1].map((i) => (
          <group key={i}>
            <mesh position={[1.15, i * 0.55, 0]} scale={0.16}>
              <boxGeometry />
              <Glow color={color} k={3} />
            </mesh>
            <mesh position={[0.62, i * 0.28, 0]} rotation={[0, 0, Math.atan2(i * 0.55, 1.15) * 0.9]} scale={[1.2, 1, 1]}>
              <boxGeometry args={[0.8, 0.014, 0.014]} />
              <Glow color={color} k={2.4} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}

export function Gateway({ color = '#4f8cff' }: { color?: string }) {
  const a = useRef<THREE.Group>(null)
  const b = useRef<THREE.Group>(null)
  useSpin(a, 0.3, 0.2)
  useSpin(b, -0.2, 0.35)
  return (
    <group>
      <group ref={a}>
        <mesh>
          <torusGeometry args={[1.05, 0.09, 12, 6]} />
          <Holo color={color} pow={1.3} />
        </mesh>
      </group>
      <group ref={b}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.75, 0.06, 12, 6]} />
          <Holo color="#8b7bff" pow={1.3} />
        </mesh>
      </group>
      <mesh scale={0.22}>
        <icosahedronGeometry args={[1, 1]} />
        <Glow color={color} k={3.4} />
      </mesh>
    </group>
  )
}

export function Registry({ color = '#38e1ff' }: { color?: string }) {
  return (
    <group>
      {[0.55, 0, -0.55].map((y, r) => (
        <group key={y} position={[0, y, 0]}>
          <mesh>
            <boxGeometry args={[1.9, 0.08, 0.9]} />
            <Metal color="#1b2a44" metalness={0.9} roughness={0.25} />
          </mesh>
          {[-0.6, 0, 0.6].map((x, c) => (
            <mesh key={x} position={[x, 0.24, 0]}>
              <boxGeometry args={[0.46, 0.34, 0.5]} />
              <Holo color={(r + c) % 2 ? color : '#7a8cff'} pow={1.2} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[-0.98, 0, -0.42]} scale={[0.05, 1.6, 0.05]}>
        <boxGeometry />
        <Glow color={color} k={2.6} />
      </mesh>
    </group>
  )
}

export function ContainerStack({ color = '#38c6ff' }: { color?: string }) {
  const boxes: [number, number, number][] = [[-0.52, -0.22, 0], [0.52, -0.22, 0], [0, 0.34, 0]]
  return (
    <group rotation={[0, 0.35, 0]}>
      {boxes.map((p, i) => (
        <group key={i} position={p}>
          <mesh>
            <boxGeometry args={[0.95, 0.48, 0.5]} />
            <Holo color={i === 2 ? '#8b7bff' : color} pow={1.2} />
          </mesh>
          {[-0.3, -0.1, 0.1, 0.3].map((x) => (
            <mesh key={x} position={[x, 0, 0.26]} scale={[0.012, 0.4, 0.01]}>
              <boxGeometry />
              <Glow color={color} k={2.2} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

/** ECS Fargate: a lattice of container cells with a travelling activation wave. */
export function ComputeCluster({ color = '#38e1ff' }: { color?: string }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const cells = useMemo(() => {
    const out: THREE.Vector3[] = []
    for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) out.push(new THREE.Vector3(x * 0.78, y * 0.78, z * 0.78))
    return out
  }, [])
  const col = useMemo(() => new THREE.Color(), [])
  const base = useMemo(() => new THREE.Color(color), [color])
  const hex = useRef<THREE.Group>(null)
  useSpin(hex, 0, 0.18)
  const act = useAct()
  useFrame(({ clock }) => {
    const m = ref.current
    if (!m) return
    const t = clock.elapsedTime * MOTION.value
    const { m: tmp, q, s: sv } = scratch
    cells.forEach((p, i) => {
      const w = 0.5 + 0.5 * Math.sin(t * 1.6 - (p.x + p.y * 1.3 + p.z * 0.7) * 1.4)
      const s = 0.26 + w * 0.12 + act.value * 0.04
      tmp.compose(p, q, sv.set(s, s, s))
      m.setMatrixAt(i, tmp)
      col.copy(base).multiplyScalar(0.7 + w * 3.4 + act.value * 1.5)
      m.setColorAt(i, col)
    })
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  })
  return (
    <group>
      <instancedMesh ref={ref} args={[undefined, undefined, cells.length]} frustumCulled={false}>
        <boxGeometry />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <group ref={hex}>
        <mesh>
          <icosahedronGeometry args={[2.35, 1]} />
          <Holo color={color} pow={2.2} opacity={0.55} />
        </mesh>
      </group>
      <Ring r={2.6} color={color} rot={[Math.PI / 2, 0, 0]} />
    </group>
  )
}

export function AiCore() {
  const m = useMemo(() => coreMat('#c18bff', '#6c7cff', '#38e1ff'), [])
  const orb = useRef<THREE.Group>(null)
  useSpin(orb, 0.2, 0.7)
  return (
    <group>
      <mesh scale={0.75}>
        <icosahedronGeometry args={[1, 4]} />
        <primitive object={m} attach="material" />
      </mesh>
      <group ref={orb}>
        {Array.from({ length: 9 }, (_, i) => {
          const u = (i / 9) * 2 - 1
          const a = i * 2.4
          const r = Math.sqrt(1 - u * u) * 1.25
          return (
            <mesh key={i} position={[Math.cos(a) * r, u * 1.25, Math.sin(a) * r]} scale={0.09}>
              <sphereGeometry />
              <Glow color="#d9b8ff" k={4} />
            </mesh>
          )
        })}
      </group>
      <Ring r={1.3} color="#b88cff" rot={[Math.PI / 2.6, 0, 0]} />
    </group>
  )
}

export function QueueTube({ color = '#34e0b0' }: { color?: string }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const N = 7
  useFrame(({ clock }) => {
    const m = ref.current
    if (!m) return
    const t = clock.elapsedTime * MOTION.value * 0.18
    const { m: tmp, p, q, s } = scratch
    for (let i = 0; i < N; i++) {
      const u = (t + i / N) % 1
      const k = 0.22 * (0.7 + 0.3 * Math.sin(u * Math.PI))
      tmp.compose(p.set(-1.2 + u * 2.4, 0, 0), q, s.set(k, k, k))
      m.setMatrixAt(i, tmp)
    }
    m.instanceMatrix.needsUpdate = true
  })
  return (
    <group>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.4, 0.4, 2.8, 24, 1, true]} />
        <Holo color={color} pow={1.2} opacity={0.8} />
      </mesh>
      <Ring r={0.41} t={0.02} color={color} rot={[0, Math.PI / 2, 0]} />
      <instancedMesh ref={ref} args={[undefined, undefined, N]} frustumCulled={false}>
        <boxGeometry />
        <meshBasicMaterial color={hdr(color, 3.2)} toneMapped={false} />
      </instancedMesh>
    </group>
  )
}

export function Bucket({ color = '#34e0b0' }: { color?: string }) {
  const g = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (g.current) g.current.children.forEach((c, i) => (c.position.y = 0.75 + i * 0.28 + Math.sin(clock.elapsedTime * MOTION.value * 1.2 + i) * 0.07))
  })
  return (
    <group>
      <mesh position={[0, -0.25, 0]}>
        <cylinderGeometry args={[0.95, 0.72, 1, 6, 1, true]} />
        <Holo color={color} pow={1.3} />
      </mesh>
      <Ring r={0.95} color={color} rot={[Math.PI / 2, 0, 0]} />
      <group ref={g}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} scale={[0.8 - i * 0.1, 0.12, 0.8 - i * 0.1]}>
            <boxGeometry />
            <Glow color={color} k={2.2 + i * 0.3} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

export function Database({ color = '#4f8cff' }: { color?: string }) {
  return (
    <group>
      <DbStack color={color} s={1.1} />
      <mesh position={[0, 0.9, 0]} scale={0.1}>
        <sphereGeometry />
        <Glow color="#ffffff" k={4} />
      </mesh>
    </group>
  )
}

export function MonitorPanel({ color = '#ffc24a' }: { color?: string }) {
  const act = useAct()
  const m = useMemo(() => waveMat(color, act), [color, act])
  return (
    <group rotation={[0, 0.2, 0]}>
      <mesh>
        <planeGeometry args={[3, 1.8]} />
        <primitive object={m} attach="material" />
      </mesh>
      <mesh position={[0, -1.12, 0]} scale={[3.1, 0.03, 0.03]}>
        <boxGeometry />
        <Glow color={color} k={2.2} />
      </mesh>
    </group>
  )
}

export function AuditStack({ color = '#ffc24a' }: { color?: string }) {
  const act = useAct()
  const m = useMemo(() => panelMat(color, act), [color, act])
  const scan = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (scan.current) scan.current.position.y = Math.sin(clock.elapsedTime * MOTION.value * 0.9) * 0.75
  })
  return (
    <group rotation={[0, -0.35, 0]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[i * 0.18, 0.5 - i * 0.34, -i * 0.28]}>
          <planeGeometry args={[1.6, 0.95]} />
          <primitive object={m} attach="material" />
        </mesh>
      ))}
      <group ref={scan} position={[0.3, 0, 0.3]}>
        <Ring r={0.34} t={0.025} color="#ffffff" k={3} />
      </group>
    </group>
  )
}

/** Expanding rings on the ground — landing zones, protected zones. */
export function PulseDisc({ radius, color, rings = 3, y = 0, active }: { radius: number; color: string; rings?: number; y?: number; active?: { value: number } }) {
  const m = useMemo(() => pulseMat(color, rings, active), [color, rings, active])
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]}>
      <planeGeometry args={[radius * 2, radius * 2]} />
      <primitive object={m} attach="material" />
    </mesh>
  )
}
