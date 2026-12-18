import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { isMobile } from '../lib/env'
import { ENV } from '../lib/world'
import Env from './Env'
import { MOTION, coreMat } from './materials'
import { Neural, shellPlace, type NetOpts } from './neural'
import { EnvLight, FlowParticles, Glow, Holo } from './parts'

export default function ContactEnv() {
  const mobile = isMobile()
  const opts = useMemo<NetOpts>(() => ({ seed: 99, count: mobile ? 110 : 220, place: shellPlace(2.4, 24, 0.7), k: 3, maxDist: 8, curve: 0.2, segs: 10 }), [mobile])
  const star = useMemo(() => coreMat('#7ae8ff', '#6c7cff', '#b07cff'), [])
  const g = useRef<THREE.Group>(null)
  const ring = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (g.current) g.current.rotation.y += dt * 0.04 * MOTION.value
    if (ring.current) ring.current.rotation.z += dt * 0.08 * MOTION.value
  })
  return (
    <>
      <Env z={ENV.contact} range={120}>
        <group position={mobile ? [0, 4.5, -4] : [8.5, 0.5, -2]}>
        <group ref={g}>
          <Neural opts={opts} amp={0.8} colA="#38e1ff" colB="#b07cff" base={0.3} />
        </group>
        <mesh scale={1.3}>
          <icosahedronGeometry args={[1, 5]} />
          <primitive object={star} attach="material" />
        </mesh>
        <mesh scale={0.45}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshBasicMaterial color={new THREE.Color('#e8fbff').multiplyScalar(6)} toneMapped={false} />
        </mesh>
        <group ref={ring} position={[0, 0, -10]}>
          <mesh>
            <torusGeometry args={[13, 0.05, 8, 160]} />
            <Glow color="#7ae8ff" k={2.4} />
          </mesh>
          <mesh>
            <torusGeometry args={[16, 0.02, 6, 160]} />
            <Glow color="#b07cff" k={1.6} />
          </mesh>
          <mesh scale={[1, 1, 0.02]}>
            <sphereGeometry args={[12.6, 48, 32]} />
            <Holo color="#38e1ff" pow={3} opacity={0.2} />
          </mesh>
        </group>
        <FlowParticles from={[0, 0, 0]} to={[0, 0, 0]} color="#7ae8ff" count={150} spread={22} converge={1} speed={0.07} size={7} spin={0.4} />
      </group>
      </Env>
      <EnvLight position={[0, 4, ENV.contact + 8]} color="#38e1ff" intensity={140} z={ENV.contact} />
      <EnvLight position={[-8, -3, ENV.contact + 2]} color="#b07cff" intensity={90} z={ENV.contact} />
    </>
  )
}
