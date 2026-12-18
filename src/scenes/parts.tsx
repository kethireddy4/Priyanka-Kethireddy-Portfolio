import { Html } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { useStore, type Group as G } from '../lib/store'
import { GROUP_SECTION, anchors, fromUI, hdr } from '../lib/world'
import { MOTION, conduitMat, flowMat, holoMat } from './materials'

type Act = { value: number }
const ActCtx = createContext<Act>({ value: 0 })
export const useAct = () => useContext(ActCtx)

/** Fresnel hologram material, brightened while its parent <Interactive/> is active. */
export function Holo({ color, opacity = 1, pow = 2 }: { color: string; opacity?: number; pow?: number }) {
  const act = useAct()
  const mat = useMemo(() => holoMat(color, { opacity, pow, active: act }), [color, opacity, pow, act])
  useEffect(() => () => mat.dispose(), [mat])
  return <primitive object={mat} attach="material" />
}

/** HDR emissive (blooms). */
export function Glow({ color, k = 2.5 }: { color: string; k?: number }) {
  const act = useAct()
  const base = useMemo(() => new THREE.Color(color), [color])
  const ref = useRef<THREE.MeshBasicMaterial>(null)
  useFrame(() => {
    ref.current?.color.copy(base).multiplyScalar(k * (1 + act.value * 1.1))
  })
  return <meshBasicMaterial ref={ref} toneMapped={false} />
}
export function GlowLine({ color, k = 2.2, opacity = 1 }: { color: string; k?: number; opacity?: number }) {
  const act = useAct()
  const base = useMemo(() => new THREE.Color(color), [color])
  const ref = useRef<THREE.LineBasicMaterial>(null)
  useFrame(() => {
    ref.current?.color.copy(base).multiplyScalar(k * (1 + act.value * 1.1))
  })
  return <lineBasicMaterial ref={ref} toneMapped={false} transparent opacity={opacity} />
}

export function Metal({
  color,
  roughness = 0.3,
  metalness = 1,
  emissive = '#000000',
  glow = 0,
  env = 1.5,
  clearcoat = 0.5,
}: {
  color: string
  roughness?: number
  metalness?: number
  emissive?: string
  glow?: number
  env?: number
  clearcoat?: number
}) {
  const act = useAct()
  const ref = useRef<THREE.MeshPhysicalMaterial>(null)
  useFrame(() => {
    if (ref.current) ref.current.emissiveIntensity = glow * (1 + act.value * 2.2)
  })
  return (
    <meshPhysicalMaterial ref={ref} color={color} roughness={roughness} metalness={metalness} emissive={emissive} emissiveIntensity={glow} envMapIntensity={env} clearcoat={clearcoat} clearcoatRoughness={0.25} />
  )
}

type IProps = {
  group: G
  id: string
  position: [number, number, number]
  label: string
  sub?: string
  labelY?: number
  hit?: number
  onSelect?: () => void
  children: ReactNode
}

/** Hover / click / camera-focus wrapper with a holographic label. Position is in world space. */
export function Interactive({ group, id, position, label, sub, labelY = 2.4, hit = 2, onSelect, children }: IProps) {
  const ref = useRef<THREE.Group>(null)
  const act = useMemo<Act>(() => ({ value: 0 }), [])
  const sectionOn = useStore((s) => s.section === GROUP_SECTION[group])
  const key = `${group}:${id}`
  useEffect(() => {
    const g = ref.current?.parent
    if (!g) return
    g.updateWorldMatrix(true, false)
    anchors.set(key, g.getWorldPosition(new THREE.Vector3()))
    return () => {
      anchors.delete(key)
    }
  }, [key])

  useFrame((_, dt) => {
    const s = useStore.getState()
    const target = s.focus[group] === id ? 1 : s.hover[group] === id ? 0.85 : 0
    act.value += (target - act.value) * Math.min(1, dt * 6)
    ref.current?.scale.setScalar(1 + act.value * 0.06)
  })

  const active = useStore((s) => s.hover[group] === id || s.focus[group] === id)
  const gated = () => useStore.getState().section !== GROUP_SECTION[group]
  const over = (e: ThreeEvent<PointerEvent>) => {
    if (fromUI(e) || gated()) return
    e.stopPropagation()
    useStore.getState().setHover(group, id)
    document.body.style.cursor = 'pointer'
  }
  const out = () => {
    const s = useStore.getState()
    if (s.hover[group] === id) s.setHover(group, null)
    document.body.style.cursor = ''
  }
  const click = (e: ThreeEvent<MouseEvent>) => {
    if (fromUI(e) || gated()) return
    e.stopPropagation()
    if (onSelect) return onSelect()
    const s = useStore.getState()
    s.setFocus(group, s.focus[group] === id ? null : id)
  }

  return (
    <ActCtx.Provider value={act}>
      <group position={position}>
        <group ref={ref} onPointerOver={over} onPointerOut={out} onClick={click}>
          {children}
          <mesh visible={false}>
            <sphereGeometry args={[hit, 10, 10]} />
          </mesh>
        </group>
        {sectionOn && (
          <Html position={[0, labelY, 0]} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
            <div className={`vlabel ${active ? 'on' : ''}`}>
              <span className="n">{label}</span>
              {sub && <span className="s">{sub}</span>}
            </div>
          </Html>
        )}
      </group>
    </ActCtx.Provider>
  )
}

/** Tube with energy pulses; brightens when any of `ids` is hovered / focused. */
export function Conduit({
  curve,
  colA,
  colB,
  radius = 0.06,
  group,
  ids,
  speed = 0.25,
  base = 0.7,
}: {
  curve: THREE.Curve<THREE.Vector3>
  colA: string
  colB: string
  radius?: number
  group?: G
  ids?: string[]
  speed?: number
  base?: number
}) {
  const geo = useMemo(() => new THREE.TubeGeometry(curve, 90, radius, 8, false), [curve, radius])
  const mat = useMemo(() => conduitMat(colA, colB, { speed, base }), [colA, colB, speed, base])
  useEffect(() => () => { geo.dispose(); mat.dispose() }, [geo, mat])
  useFrame((_, dt) => {
    let hi = 0
    if (group && ids) {
      const s = useStore.getState()
      hi = ids.some((i) => s.hover[group] === i || s.focus[group] === i) ? 1 : 0
    }
    const u = mat.uniforms.uActive
    u.value += (hi - u.value) * Math.min(1, dt * 6)
  })
  return <mesh geometry={geo} material={mat} />
}

/** Cubes travelling along a curve (data packets). */
export function Packets({ curve, count, color, size = 0.16, speed = 0.1, k = 3 }: { curve: THREE.Curve<THREE.Vector3>; count: number; color: string; size?: number; speed?: number; k?: number }) {
  const pts = useMemo(() => curve.getPoints(180), [curve])
  const ref = useRef<THREE.InstancedMesh>(null)
  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), p: new THREE.Vector3(), s: new THREE.Vector3() }), [])
  const offs = useMemo(() => Array.from({ length: count }, (_, i) => (i + 0.35 * Math.sin(i * 12.9898)) / count), [count])
  useFrame(({ clock }) => {
    const mesh = ref.current
    if (!mesh) return
    const t = clock.elapsedTime * speed * MOTION.value
    for (let i = 0; i < count; i++) {
      const u = (((t + offs[i]) % 1) + 1) % 1
      const f = u * (pts.length - 1)
      const i0 = Math.floor(f)
      tmp.p.lerpVectors(pts[i0], pts[Math.min(i0 + 1, pts.length - 1)], f - i0)
      const sc = size * (0.5 + 0.9 * Math.sin(u * Math.PI))
      tmp.s.set(sc, sc, sc)
      tmp.e.set(u * 9 + i, u * 7, i)
      tmp.q.setFromEuler(tmp.e)
      tmp.m.compose(tmp.p, tmp.q, tmp.s)
      mesh.setMatrixAt(i, tmp.m)
    }
    mesh.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial color={hdr(color, k)} toneMapped={false} />
    </instancedMesh>
  )
}

/** Soft particles flowing between two points (ingestion, rising energy…). */
export function FlowParticles({
  from,
  to,
  color,
  count = 120,
  spread = 1,
  converge = 0,
  speed = 0.2,
  size = 8,
  spin = 0,
}: {
  from: [number, number, number]
  to: [number, number, number]
  color: string
  count?: number
  spread?: number
  converge?: number
  speed?: number
  size?: number
  spin?: number
}) {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const off = new Float32Array(count * 3)
    const seed = new Float32Array(count)
    let st = 0x9e3779b9 // seeded RNG keeps the particle field identical on every render
    const rnd = () => { st = (st + 0x6d2b79f5) | 0; let t = Math.imul(st ^ (st >>> 15), 1 | st); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
    for (let i = 0; i < count; i++) {
      off[i * 3] = rnd() * 2 - 1
      off[i * 3 + 1] = rnd() * 2 - 1
      off[i * 3 + 2] = rnd() * 2 - 1
      seed[i] = rnd()
    }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3))
    g.setAttribute('aOff', new THREE.BufferAttribute(off, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    return g
  }, [count])
  const mat = useMemo(
    () => flowMat({ from: new THREE.Vector3(...from), to: new THREE.Vector3(...to), color, spread, converge, speed, size, spin }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
  useEffect(() => () => { geo.dispose(); mat.dispose() }, [geo, mat])
  return <points geometry={geo} material={mat} frustumCulled={false} />
}

/** Point light whose intensity fades out when the camera is far away. */
export function EnvLight({ position, color, intensity, z, range = 70, distance = 30, decay = 1.7 }: { position: [number, number, number]; color: string; intensity: number; z: number; range?: number; distance?: number; decay?: number }) {
  const ref = useRef<THREE.PointLight>(null)
  useFrame(({ camera }) => {
    if (!ref.current) return
    const d = Math.abs(camera.position.z - z)
    ref.current.intensity = intensity * (1 - THREE.MathUtils.clamp(d / range, 0, 1))
  })
  return <pointLight ref={ref} position={position} color={color} intensity={0} distance={distance} decay={decay} />
}

export function Edges({ geometry, color, k = 2.2, opacity = 1 }: { geometry: THREE.BufferGeometry; color: string; k?: number; opacity?: number }) {
  const edges = useMemo(() => new THREE.EdgesGeometry(geometry), [geometry])
  useEffect(() => () => edges.dispose(), [edges])
  return (
    <lineSegments geometry={edges}>
      <GlowLine color={color} k={k} opacity={opacity} />
    </lineSegments>
  )
}
