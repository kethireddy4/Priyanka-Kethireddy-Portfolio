import { useFrame } from '@react-three/fiber'
import { useRef, type ReactNode } from 'react'
import * as THREE from 'three'

/** An environment placed on the flight path; only drawn while the camera is nearby. */
export default function Env({ z, range = 130, children }: { z: number; range?: number; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null)
  useFrame(({ camera }) => {
    if (ref.current) ref.current.visible = Math.abs(camera.position.z - z) < range
  })
  return (
    <group ref={ref} position={[0, 0, z]}>
      {children}
    </group>
  )
}
