import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { isMobile } from '../lib/env'
import { ENV, hdr } from '../lib/world'
import Env from './Env'
import { MOTION, gridMat } from './materials'
import {
  AiCore, AuditStack, Bucket, Certificate, CdnHub, ComputeCluster, ContainerStack, Database, Gateway, Globe, LoadBalancer, MonitorPanel, PulseDisc, QueueTube, Registry, Shield,
} from './models'
import { Conduit, EnvLight, FlowParticles, Glow, GlowLine, Holo, Interactive, Metal, Packets } from './parts'

type N = { id: string; label: string; sub: string; pos: [number, number, number]; node: ReactNode; hit?: number }
const NODES: N[] = [
  { id: 'r53', label: 'Route 53', sub: 'DNS', pos: [-17, 6.5, 1], node: <Globe /> },
  { id: 'cf', label: 'CloudFront', sub: 'Distribution', pos: [-9, 7.4, -1], node: <CdnHub /> },
  { id: 'waf', label: 'WAF', sub: 'Security', pos: [-1, 6.6, 2], node: <Shield /> },
  { id: 'acm', label: 'Certificate Manager', sub: 'Certificates', pos: [7, 7.4, -1], node: <Certificate /> },
  { id: 'alb', label: 'Application Load Balancer', sub: 'ALB', pos: [14.5, 6, 1], node: <LoadBalancer /> },
  { id: 'vpc', label: 'VPC', sub: 'Networking', pos: [-17.5, 0, -2], node: <Gateway /> },
  { id: 'docker', label: 'Docker', sub: 'Containers', pos: [-11.5, 2.4, 3], node: <ContainerStack /> },
  { id: 'ecr', label: 'Amazon ECR', sub: 'Container registry', pos: [-11, -2.4, -3], node: <Registry /> },
  { id: 'ecs', label: 'ECS Fargate', sub: 'Compute', pos: [0, 0, 0], node: <ComputeCluster />, hit: 3.2 },
  { id: 'bedrock', label: 'Amazon Bedrock', sub: 'Generative AI', pos: [11, 1.6, -3], node: <AiCore />, hit: 2.2 },
  { id: 'sqs', label: 'Amazon SQS', sub: 'Messaging', pos: [16, -2.2, 2], node: <QueueTube /> },
  { id: 's3', label: 'Amazon S3', sub: 'Storage', pos: [-9, -6.6, 0], node: <Bucket /> },
  { id: 'rds', label: 'Amazon RDS', sub: 'Database', pos: [-2.5, -7, 3], node: <Database /> },
  { id: 'cw', label: 'CloudWatch', sub: 'Monitoring', pos: [5.5, -6, 2], node: <MonitorPanel /> },
  { id: 'ct', label: 'CloudTrail', sub: 'Auditing', pos: [13, -6.6, -2], node: <AuditStack /> },
]
// Conceptual relationships only — not a verified deployment architecture.
const LINKS: [string, string, string, string][] = [
  ['r53', 'cf', '#8b7bff', '#7a8cff'], ['cf', 'waf', '#7a8cff', '#ff7ab8'], ['waf', 'acm', '#ff7ab8', '#ff9ad0'], ['acm', 'alb', '#ff9ad0', '#38e1ff'],
  ['alb', 'ecs', '#38e1ff', '#38e1ff'], ['docker', 'ecr', '#38c6ff', '#38e1ff'], ['ecr', 'ecs', '#38e1ff', '#38e1ff'], ['vpc', 'ecs', '#4f8cff', '#38e1ff'],
  ['ecs', 'bedrock', '#38e1ff', '#c18bff'], ['ecs', 'sqs', '#38e1ff', '#34e0b0'], ['ecs', 's3', '#38e1ff', '#34e0b0'], ['ecs', 'rds', '#38e1ff', '#4f8cff'],
  ['ecs', 'cw', '#38e1ff', '#ffc24a'], ['cw', 'ct', '#ffc24a', '#ffc24a'],
]
const P = (id: string) => new THREE.Vector3(...NODES.find((n) => n.id === id)!.pos)

function Racks({ mobile }: { mobile: boolean }) {
  const leds = useRef<THREE.InstancedMesh>(null)
  const n = mobile ? 7 : 11
  const racks = useMemo(() => Array.from({ length: n }, (_, i) => -30 + i * (60 / (n - 1))), [n])
  const ledData = useMemo(() => {
    const out: { p: THREE.Vector3; c: THREE.Color }[] = []
    const pal = ['#38e1ff', '#4f8cff', '#8b7bff', '#34e0b0']
    racks.forEach((x, ri) => {
      for (let k = 0; k < 18; k++) out.push({ p: new THREE.Vector3(x - 1 + (k % 2) * 0.9, -6 + k * 1.1, -13 + 0.78), c: new THREE.Color(pal[(ri + k) % 4]).multiplyScalar(1.4 + ((ri * 7 + k * 3) % 5) * 0.5) })
    })
    return out
  }, [racks])
  return (
    <group>
      {racks.map((x) => (
        <mesh key={x} position={[x, 5.5, -13]} castShadow>
          <boxGeometry args={[3.2, 22, 1.5]} />
          <Metal color="#0b1322" roughness={0.4} metalness={0.9} />
        </mesh>
      ))}
      <instancedMesh
        ref={(m) => {
          if (m && !leds.current) {
            leds.current = m
            ledData.forEach((d, i) => {
              m.setMatrixAt(i, new THREE.Matrix4().compose(d.p, new THREE.Quaternion(), new THREE.Vector3(0.5, 0.1, 0.05)))
              m.setColorAt(i, d.c)
            })
            m.instanceMatrix.needsUpdate = true
            if (m.instanceColor) m.instanceColor.needsUpdate = true
          }
        }}
        args={[undefined, undefined, ledData.length]}
        frustumCulled={false}
      >
        <boxGeometry />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  )
}

export default function VedaEnv() {
  const mobile = isMobile()
  const floor = useMemo(() => gridMat('#38c6ff', 2.5, 0.8), [])
  const cloudBox = useMemo(() => new THREE.BoxGeometry(46, 22, 20), [])
  const vpcBox = useMemo(() => new THREE.BoxGeometry(36, 13, 14), [])
  const curves = useMemo(
    () =>
      LINKS.map(([a, b]) => {
        const A = P(a)
        const B = P(b)
        const mid = A.clone().add(B).multiplyScalar(0.5).add(new THREE.Vector3(0, 1.8, 1.4))
        return new THREE.QuadraticBezierCurve3(A, mid, B)
      }),
    [],
  )
  const dome = useRef<THREE.Mesh>(null)
  useFrame((_, dt) => {
    if (dome.current) dome.current.rotation.y += dt * 0.05 * MOTION.value
  })
  return (
    <>
      <Env z={ENV.veda} range={130}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -9, 0]} receiveShadow>
          <circleGeometry args={[34, 8]} />
          <meshStandardMaterial color="#060b16" roughness={0.3} metalness={0.9} envMapIntensity={0.9} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -8.97, 0]} material={floor}>
          <circleGeometry args={[34, 8]} />
        </mesh>
        <PulseDisc radius={13} color="#38c6ff" rings={4} y={-8.9} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -8.95, 0]}>
          <torusGeometry args={[33, 0.06, 6, 8]} />
          <Glow color="#38c6ff" k={2} />
        </mesh>
        <Racks mobile={mobile} />
        {/* Conceptual boundaries */}
        <lineSegments geometry={useMemo(() => new THREE.EdgesGeometry(cloudBox), [cloudBox])} position={[0, 0.5, 0]}>
          <GlowLine color="#38c6ff" k={1} opacity={0.55} />
        </lineSegments>
        <lineSegments geometry={useMemo(() => new THREE.EdgesGeometry(vpcBox), [vpcBox])} position={[-0.5, -0.5, 0]}>
          <GlowLine color="#8b7bff" k={1.3} opacity={0.6} />
        </lineSegments>
        <mesh ref={dome} position={[0, -0.5, 0]} scale={[1, 0.8, 1]}>
          <sphereGeometry args={[9, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <Holo color="#7a6cff" pow={3} opacity={0.45} />
        </mesh>
        {curves.map((c, i) => (
          <group key={i}>
            <Conduit curve={c} colA={LINKS[i][2]} colB={LINKS[i][3]} radius={0.05} group="veda" ids={[LINKS[i][0], LINKS[i][1]]} speed={0.2} base={0.6} />
            <Packets curve={c} count={4} color={LINKS[i][3]} size={0.15} speed={0.08} />
          </group>
        ))}
        {NODES.map((n) => (
          <Interactive key={n.id} group="veda" id={n.id} position={n.pos} label={n.label} sub={n.sub} labelY={n.id === 'ecs' ? 3.6 : 2.2} hit={n.hit ?? 1.7}>
            {n.node}
          </Interactive>
        ))}
        <FlowParticles from={[-20, 7, 0]} to={[16, 6, 0]} color="#7ae8ff" count={60} spread={1.2} converge={0} speed={0.07} size={6} />
        <mesh position={[0, -8.9, 0]} visible={false}>
          <boxGeometry />
          <meshBasicMaterial color={hdr('#fff', 1)} />
        </mesh>
      </Env>
      <EnvLight position={[-14, 9, ENV.veda + 8]} color="#38d6ff" intensity={520} z={ENV.veda} range={100} distance={50} />
      <EnvLight position={[14, 8, ENV.veda + 8]} color="#8b7bff" intensity={420} z={ENV.veda} range={100} distance={50} />
      <EnvLight position={[0, -4, ENV.veda + 6]} color="#38e1ff" intensity={260} z={ENV.veda} range={100} distance={36} />
    </>
  )
}
