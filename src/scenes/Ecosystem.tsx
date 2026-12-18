import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { scrollToId } from '../lib/scroll'
import { ENV } from '../lib/world'
import Env from './Env'
import { MOTION, coreMat } from './materials'
import { Conduit, EnvLight, FlowParticles, Glow, Holo, Interactive, Metal, Packets } from './parts'

const POS: Record<string, [number, number, number]> = { hero: [-10, 1.5, -3], oasis: [0, -2.4, 6], veda: [10, 1.5, -3] }
const HUB = new THREE.Vector3(0, 0.5, -2)

function HeroOrb() {
  const m = useMemo(() => coreMat('#38e1ff', '#6c7cff', '#9a7cff'), [])
  const g = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (g.current) g.current.rotation.y += dt * 0.3 * MOTION.value
  })
  return (
    <group ref={g}>
      <mesh scale={1.7}>
        <icosahedronGeometry args={[1, 4]} />
        <primitive object={m} attach="material" />
      </mesh>
      <mesh scale={2.4}>
        <sphereGeometry args={[1, 28, 20]} />
        <Holo color="#7a8cff" pow={2.6} opacity={0.6} />
      </mesh>
    </group>
  )
}
function OasisOrb() {
  const g = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (g.current) {
      g.current.rotation.y += dt * 0.4 * MOTION.value
      g.current.rotation.x += dt * 0.12 * MOTION.value
    }
  })
  return (
    <group ref={g}>
      <mesh scale={1.7}>
        <icosahedronGeometry args={[1, 1]} />
        <Metal color="#e2a24a" roughness={0.22} glow={0.35} emissive="#ff9a2e" env={2.2} />
      </mesh>
      <mesh scale={2.45} rotation={[Math.PI / 2.3, 0, 0]}>
        <torusGeometry args={[1, 0.02, 8, 100]} />
        <Glow color="#ffb85a" k={2.6} />
      </mesh>
    </group>
  )
}
function VedaOrb() {
  const g = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (g.current) g.current.rotation.y += dt * 0.35 * MOTION.value
  })
  return (
    <group ref={g}>
      <mesh scale={1.8}>
        <boxGeometry args={[1.2, 1.2, 1.2]} />
        <Holo color="#38d6ff" pow={1.4} opacity={0.9} />
      </mesh>
      <mesh scale={1.2} rotation={[0.6, 0.6, 0]}>
        <boxGeometry args={[1.2, 1.2, 1.2]} />
        <Glow color="#38d6ff" k={1.4} />
      </mesh>
      <mesh scale={2.7} rotation={[0, 0, Math.PI / 2.6]}>
        <torusGeometry args={[1, 0.02, 8, 100]} />
        <Glow color="#7ae8ff" k={2.4} />
      </mesh>
    </group>
  )
}

const ORBS = [
  { id: 'hero', label: 'Data Universe', sub: 'Hero', color: '#7a8cff', to: 'top', node: <HeroOrb /> },
  { id: 'oasis', label: 'OASIS DATALAKE', sub: 'Medallion pipeline', color: '#ffb25a', to: 'oasis', node: <OasisOrb /> },
  { id: 'veda', label: 'VEDA', sub: 'AWS infrastructure', color: '#38d6ff', to: 'veda', node: <VedaOrb /> },
] as const

export default function EcosystemEnv() {
  const hubMat = useMemo(() => coreMat('#9fb6ff', '#6c7cff', '#38e1ff'), [])
  const curves = useMemo(
    () =>
      ORBS.map((o) => {
        const p = new THREE.Vector3(...POS[o.id])
        const mid = p.clone().add(HUB).multiplyScalar(0.5).add(new THREE.Vector3(0, 2.4, 1))
        return new THREE.QuadraticBezierCurve3(HUB.clone(), mid, p)
      }),
    [],
  )
  return (
    <>
      <Env z={ENV.ecosystem} range={110}>
        <mesh position={HUB} scale={0.8}>
          <icosahedronGeometry args={[1, 4]} />
          <primitive object={hubMat} attach="material" />
        </mesh>
        <mesh position={HUB} scale={0.28}>
          <sphereGeometry />
          <meshBasicMaterial color={new THREE.Color('#ffffff').multiplyScalar(5)} toneMapped={false} />
        </mesh>
        {ORBS.map((o, i) => (
          <group key={o.id}>
            <Conduit curve={curves[i]} colA="#9fb6ff" colB={o.color} radius={0.05} group="eco" ids={[o.id]} />
            <Packets curve={curves[i]} count={7} color={o.color} size={0.18} speed={0.09} />
            <Interactive group="eco" id={o.id} position={POS[o.id]} label={o.label} sub={o.sub} labelY={3.4} hit={3} onSelect={() => scrollToId(o.to)}>
              {o.node}
            </Interactive>
          </group>
        ))}
        <FlowParticles from={[0, 0.5, -2]} to={[0, 0.5, -2]} color="#9fb6ff" count={80} spread={9} converge={1} speed={0.1} size={6} spin={0.3} />
      </Env>
      <EnvLight position={[0, 5, ENV.ecosystem + 6]} color="#9fb6ff" intensity={120} z={ENV.ecosystem} />
      <EnvLight position={[-9, 2, ENV.ecosystem - 2]} color="#6c7cff" intensity={80} z={ENV.ecosystem} />
      <EnvLight position={[9, 2, ENV.ecosystem - 2]} color="#38d6ff" intensity={80} z={ENV.ecosystem} />
    </>
  )
}
