import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer, SMAA, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { isMobile, pointer, prefersReducedMotion } from '../lib/env'
import { useStore } from '../lib/store'
import { ENV, SECTIONS, mulberry32 } from '../lib/world'
import { AboutEnv, EducationEnv, ExperienceEnv, SkillsEnv } from './Corridor'
import ContactEnv from './Contact'
import EcosystemEnv from './Ecosystem'
import FlowEnv from './Flow'
import HeroEnv from './Hero'
import { Drifters, Trails } from './Ambient'
import { BOOST, MOTION, PIXEL, PTR, TIME, domeMat, dustMat } from './materials'
import OasisEnv from './Oasis'
import { palettes } from './palettes'
import { camState, measure, targetShot } from './rig'
import type { Shot } from './shots'
import VedaEnv from './Veda'

const STILL = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('still')
const T: Shot = { pos: new THREE.Vector3(), look: new THREE.Vector3() }
/** Background energy per section: About flowing particles, Experience brighter energy lines, Skills connected nodes,
 *  Projects animated data streams, Contact calm. (Multiplies particle, trail, filament and node brightness.) */
const INTENSITY: Record<(typeof SECTIONS)[number], number> = { top: 1.1, about: 1.25, experience: 1.55, skills: 1.4, ecosystem: 1.2, oasis: 1.05, veda: 1.15, flow: 1.5, education: 1.1, contact: 0.85 }
const c1 = new THREE.Color()
const c2 = new THREE.Color()

function Dust({ mobile }: { mobile: boolean }) {
  const box = useMemo(() => new THREE.Vector3(96, 60, 170), [])
  const mat = useMemo(() => dustMat(box), [box])
  const geo = useMemo(() => {
    const n = mobile ? 1300 : 4200
    const r = mulberry32(1234)
    const p = new Float32Array(n * 3)
    const seed = new Float32Array(n)
    const size = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      p[i * 3] = r() * box.x
      p[i * 3 + 1] = r() * box.y
      p[i * 3 + 2] = r() * box.z
      seed[i] = r()
      size[i] = 0.45 + Math.pow(r(), 3) * 2.1
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(p, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    g.setAttribute('aSize', new THREE.BufferAttribute(size, 1))
    return g
  }, [mobile, box])
  useEffect(() => () => { geo.dispose(); mat.dispose() }, [geo, mat])
  useFrame(({ camera }) => {
    mat.uniforms.uCam.value.copy(camera.position)
  })
  return <points geometry={geo} material={mat} frustumCulled={false} renderOrder={5} />
}

function Scene({ mobile, reduced, onWarm }: { mobile: boolean; reduced: boolean; onWarm: () => void }) {
  const { camera, size, gl, setDpr } = useThree()
  const dome = useRef<THREE.Mesh>(null)
  const domeMaterial = useMemo(() => domeMat(), [])
  useEffect(() => () => domeMaterial.dispose(), [domeMaterial])
  const l1 = useRef<THREE.PointLight>(null)
  const l2 = useRef<THREE.PointLight>(null)
  const key = useRef<THREE.DirectionalLight>(null)
  const frames = useRef(0)
  const fogRef = useRef<THREE.FogExp2>(null)

  useEffect(() => {
    measure()
    const ro = new ResizeObserver(() => measure())
    ro.observe(document.body)
    window.addEventListener('resize', measure)
    const t = setTimeout(measure, 800)
    const lost = (e: Event) => {
      e.preventDefault()
      useStore.getState().setWebgl(false)
    }
    gl.domElement.addEventListener('webglcontextlost', lost)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
      clearTimeout(t)
      gl.domElement.removeEventListener('webglcontextlost', lost)
    }
  }, [gl])

  useFrame((state, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05)
    TIME.value = state.clock.elapsedTime
    MOTION.value = reduced ? 0 : 1
    PIXEL.value = gl.getPixelRatio()
    const vh = window.innerHeight
    const aspect = size.width / size.height
    const s = targetShot(window.scrollY, vh, aspect, T)

    if (s.active !== camState.active) {
      camState.active = s.active
      const st = useStore.getState()
      st.setSection(s.active)
      ;(['oasis', 'veda', 'flow', 'eco'] as const).forEach((g) => {
        st.setFocus(g, null)
        st.setHover(g, null)
      })
    }

    if (!camState.init) {
      camState.pos.copy(T.pos)
      camState.look.copy(T.look)
      camState.init = true
    }
    camState.pos.lerp(T.pos, STILL ? 1 : 1 - Math.exp(-dt * 6))
    camState.look.lerp(T.look, STILL ? 1 : 1 - Math.exp(-dt * 7))
    const k = 1 - Math.exp(-dt * 3)
    pointer.sx += (pointer.x - pointer.sx) * k
    pointer.sy += (pointer.y - pointer.sy) * k
    const t = state.clock.elapsedTime
    const px = reduced ? 0 : pointer.sx * 0.55 + Math.sin(t * 0.12) * 0.2
    const py = reduced ? 0 : pointer.sy * 0.3 + Math.sin(t * 0.1) * 0.12
    camera.position.set(camState.pos.x + px, camState.pos.y + py, camState.pos.z)
    camera.lookAt(camState.look)
    PTR.value.set(reduced ? 0 : pointer.sx, reduced ? 0 : pointer.sy)

    const sp = camera.position.distanceTo(camState.prev) / Math.max(dt, 1e-3)
    camState.prev.copy(camera.position)
    camState.speed += (sp - camState.speed) * (1 - Math.exp(-dt * 4))
    const pc = camera as THREE.PerspectiveCamera
    const fov = 50 + Math.min(5, camState.speed * 0.07)
    if (Math.abs(pc.fov - fov) > 0.02) {
      pc.fov = fov
      pc.updateProjectionMatrix()
    }

    // palette blend between the two sections currently in view
    const pa = palettes[SECTIONS[s.i]]
    const pb = palettes[SECTIONS[s.j]]
    const e = s.b * s.b * (3 - 2 * s.b)
    const u = domeMaterial.uniforms
    const kk = STILL ? 1 : 1 - Math.exp(-dt * 3)
    for (const [name, ka] of [['uA', 'a'], ['uB', 'b'], ['uC', 'c']] as const) {
      c1.set(pa[ka])
      c2.set(pb[ka])
      u[name].value.lerp(c1.lerp(c2, e), kk)
    }
    u.uCamPos.value.copy(camera.position)
    // section-aware intensity: eased between the two sections currently in view
    BOOST.value += (0.55 * (INTENSITY[SECTIONS[s.i]] * (1 - e) + INTENSITY[SECTIONS[s.j]] * e) - BOOST.value) * kk
    if (dome.current) dome.current.position.copy(camera.position)
    c1.set(pa.fog).lerp(c2.set(pb.fog), e)
    if (fogRef.current) fogRef.current.color.lerp(c1, kk)
    if (l1.current && l2.current) {
      c1.set(pa.l1).lerp(c2.set(pb.l1), e)
      l1.current.color.lerp(c1, kk)
      c1.set(pa.l2).lerp(c2.set(pb.l2), e)
      l2.current.color.lerp(c1, kk)
      l1.current.position.set(camera.position.x - 7, camera.position.y + 6, camera.position.z + 4)
      l2.current.position.set(camera.position.x + 7, camera.position.y - 3, camera.position.z + 3)
    }
    // shadow key light follows whichever facility is nearest
    if (key.current) {
      const zc = Math.abs(camera.position.z - ENV.oasis) < Math.abs(camera.position.z - ENV.veda) ? ENV.oasis : ENV.veda
      const cx = zc === ENV.oasis ? 0 : 0
      key.current.position.set(cx + 14, 30, zc + 16)
      key.current.target.position.set(cx, 0, zc)
      key.current.target.updateMatrixWorld()
    }

    frames.current++
    if (frames.current === 8) useStore.getState().setReady(true)
    if (frames.current === 12) onWarm()
  })

  return (
    <>
      <fogExp2 ref={fogRef} attach="fog" args={['#04061a', 0.0105]} />
      <mesh ref={dome} renderOrder={-1000} frustumCulled={false}>
        <sphereGeometry args={[200, 32, 20]} />
        <primitive object={domeMaterial} attach="material" />
      </mesh>
      <ambientLight intensity={0.22} />
      <pointLight ref={l1} intensity={170} distance={70} decay={1.6} color="#38e1ff" />
      <pointLight ref={l2} intensity={100} distance={60} decay={1.6} color="#8b5cf6" />
      <directionalLight
        ref={key}
        intensity={1.1}
        color="#dbe8ff"
        castShadow={!mobile}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-36}
        shadow-camera-right={36}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        shadow-camera-near={1}
        shadow-camera-far={90}
        shadow-bias={-0.0006}
        shadow-normalBias={0.04}
      />
      <Environment resolution={256} frames={1} environmentIntensity={0.6}>
        <Lightformer form="rect" intensity={5} color="#6fd8ff" position={[-8, 5, -6]} scale={[14, 4, 1]} rotation-y={Math.PI / 3} />
        <Lightformer form="rect" intensity={4} color="#9a7cff" position={[9, 3, -5]} scale={[12, 3, 1]} rotation-y={-Math.PI / 3} />
        <Lightformer form="rect" intensity={6} color="#ffb870" position={[0, 7, 6]} scale={[16, 2.5, 1]} rotation-x={Math.PI / 2.4} />
        <Lightformer form="rect" intensity={2.5} color="#ffffff" position={[0, -6, 0]} scale={[20, 2, 1]} rotation-x={-Math.PI / 2} />
        <Lightformer form="ring" intensity={3} color="#bcd8ff" position={[0, 2, -10]} scale={8} />
      </Environment>

      <Dust mobile={mobile} />
      <Trails mobile={mobile} />
      <Drifters mobile={mobile} />
      <HeroEnv />
      <AboutEnv />
      <ExperienceEnv />
      <SkillsEnv />
      <EcosystemEnv />
      <OasisEnv />
      <VedaEnv />
      <FlowEnv />
      <EducationEnv />
      <ContactEnv />

      <PerformanceMonitor onChange={({ factor }) => setDpr(THREE.MathUtils.lerp(1, mobile ? 1.25 : 1.5, factor))} />
      <EffectComposer multisampling={0} enableNormalPass={false}>
        <Bloom mipmapBlur intensity={mobile ? 0.25 : 0.35} luminanceThreshold={1} luminanceSmoothing={0.25} radius={0.6} />
        <Vignette eskil={false} offset={0.34} darkness={0.3} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <SMAA />
      </EffectComposer>
    </>
  )
}

export default function World() {
  const mobile = useMemo(() => isMobile(), [])
  const reduced = useMemo(() => prefersReducedMotion(), [])
  // The intro overlay is fully opaque, so rendering this heavy scene underneath only steals GPU time from it.
  // Render a few frames first (compiles every shader), then pause until the intro is over.
  const [warm, setWarm] = useState(false)
  const playing = useStore((s) => s.intro === 'playing')
  const section = useStore((s) => s.section)
  const project = section === 'oasis' || section === 'veda' || section === 'ecosystem' || section === 'flow'
  return (
    <div className="fixed inset-0 z-0 mix-blend-screen transition-opacity duration-700" style={{ opacity: project ? 0.85 : section === 'top' ? 0.5 : 0.26 }} aria-hidden="true">
      <Canvas
        eventSource={document.getElementById('root') ?? undefined}
        eventPrefix="client"
        dpr={mobile ? [1, 1.25] : [1, 1.5]}
        camera={{ fov: 50, near: 0.1, far: 320, position: [0, 0.8, 15] }}
        frameloop={playing && warm ? 'never' : 'always'}
        shadows={mobile ? false : "percentage"}
        gl={{ antialias: false, powerPreference: 'high-performance', toneMapping: THREE.NoToneMapping }}
      >
        <Scene mobile={mobile} reduced={reduced} onWarm={() => setWarm(true)} />
      </Canvas>
    </div>
  )
}
