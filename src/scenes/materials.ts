import * as THREE from 'three'
import * as S from './shaders'

/** Shared uniforms: updated once per frame by <World/>, referenced by every shader. */
export const TIME = { value: 0 }
export const MOTION = { value: 1 }
export const PIXEL = { value: 1 }
/** Per-section background intensity (1 = baseline); eased by <World/> as you move between sections. */
export const BOOST = { value: 1 }
/** Smoothed pointer position in [-1, 1] for depth-dependent parallax of particles. */
export const PTR = { value: new THREE.Vector2() }

const add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending } as const

export const dustMat = (box: THREE.Vector3) =>
  new THREE.ShaderMaterial({ vertexShader: S.dustVert, fragmentShader: S.dustFrag, uniforms: { uTime: TIME, uMotion: MOTION, uPixel: PIXEL, uCam: { value: new THREE.Vector3() }, uBox: { value: box }, uPtr: PTR, uBoost: BOOST }, ...add })

export const trailMat = (box: THREE.Vector3) =>
  new THREE.ShaderMaterial({ vertexShader: S.trailVert, fragmentShader: S.trailFrag, uniforms: { uTime: TIME, uMotion: MOTION, uCam: { value: new THREE.Vector3() }, uBox: { value: box }, uPtr: PTR, uBoost: BOOST }, ...add })

export const domeMat = () =>
  new THREE.ShaderMaterial({
    vertexShader: S.domeVert,
    fragmentShader: S.domeFrag,
    uniforms: {
      uTime: TIME,
      uMotion: MOTION,
      uA: { value: new THREE.Color('#2b1b6b') },
      uB: { value: new THREE.Color('#0a2f6b') },
      uC: { value: new THREE.Color('#0b6f8f') },
      uCamPos: { value: new THREE.Vector3() },
    },
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    fog: false,
  })

export type FilamentOpts = { colA: string; colB: string; amp: number; base: number }
export const filamentMat = (o: FilamentOpts) =>
  new THREE.ShaderMaterial({
    vertexShader: S.filamentVert,
    fragmentShader: S.filamentFrag,
    uniforms: {
      uTime: TIME,
      uMotion: MOTION,
      uAmp: { value: o.amp },
      uHi: { value: 0 },
      uBase: { value: o.base },
      uBoost: BOOST,
      uColA: { value: new THREE.Color(o.colA) },
      uColB: { value: new THREE.Color(o.colB) },
    },
    ...add,
  })

export const nodeMat = (amp: number) =>
  new THREE.ShaderMaterial({
    vertexShader: S.nodeVert,
    fragmentShader: S.nodeFrag,
    uniforms: { uTime: TIME, uMotion: MOTION, uPixel: PIXEL, uAmp: { value: amp }, uHi: { value: 0 }, uBoost: BOOST },
    ...add,
  })

export const coreMat = (a = '#38e1ff', b = '#3b6cff', c = '#8b5cf6') =>
  new THREE.ShaderMaterial({
    vertexShader: S.coreVert,
    fragmentShader: S.coreFrag,
    uniforms: { uTime: TIME, uMotion: MOTION, uColA: { value: new THREE.Color(a) }, uColB: { value: new THREE.Color(b) }, uColC: { value: new THREE.Color(c) } },
    ...add,
  })

export const holoMat = (color: string, opts: { opacity?: number; pow?: number; active?: { value: number } } = {}) =>
  new THREE.ShaderMaterial({
    vertexShader: S.holoVert,
    fragmentShader: S.holoFrag,
    uniforms: {
      uTime: TIME,
      uMotion: MOTION,
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opts.opacity ?? 1 },
      uPow: { value: opts.pow ?? 2 },
      uActive: opts.active ?? { value: 0 },
    },
    side: THREE.DoubleSide,
    ...add,
  })

export const conduitMat = (colA: string, colB: string, opts: { speed?: number; base?: number } = {}) =>
  new THREE.ShaderMaterial({
    vertexShader: S.conduitVert,
    fragmentShader: S.conduitFrag,
    uniforms: {
      uTime: TIME,
      uMotion: MOTION,
      uColA: { value: new THREE.Color(colA) },
      uColB: { value: new THREE.Color(colB) },
      uActive: { value: 0 },
      uSpeed: { value: opts.speed ?? 0.25 },
      uBase: { value: opts.base ?? 0.7 },
    },
    ...add,
  })

export const shaftMat = (color: string, power = 1) =>
  new THREE.ShaderMaterial({
    vertexShader: S.conduitVert,
    fragmentShader: S.shaftFrag,
    uniforms: { uTime: TIME, uMotion: MOTION, uColor: { value: new THREE.Color(color) }, uPower: { value: power } },
    side: THREE.DoubleSide,
    ...add,
  })

const planar = (frag: string, color: string, active?: { value: number }) =>
  new THREE.ShaderMaterial({
    vertexShader: S.holoVert,
    fragmentShader: frag,
    uniforms: { uTime: TIME, uMotion: MOTION, uColor: { value: new THREE.Color(color) }, uActive: active ?? { value: 0 }, uRings: { value: 3 } },
    side: THREE.DoubleSide,
    ...add,
  })
export const panelMat = (color: string, active?: { value: number }) => planar(S.panelFrag, color, active)
export const waveMat = (color: string, active?: { value: number }) => planar(S.waveFrag, color, active)
export const pulseMat = (color: string, rings = 3, active?: { value: number }) => {
  const m = planar(S.pulseFrag, color, active)
  m.uniforms.uRings.value = rings
  return m
}
export const scanMat = (color: string) =>
  new THREE.ShaderMaterial({ vertexShader: S.holoVert, fragmentShader: S.scanFrag, uniforms: { uColor: { value: new THREE.Color(color) } }, side: THREE.DoubleSide, ...add })

export const flowMat = (o: { from: THREE.Vector3; to: THREE.Vector3; color: string; spread: number; converge: number; speed: number; size: number; spin?: number }) =>
  new THREE.ShaderMaterial({
    vertexShader: S.flowVert,
    fragmentShader: S.flowFrag,
    uniforms: {
      uTime: TIME,
      uMotion: MOTION,
      uPixel: PIXEL,
      uFrom: { value: o.from },
      uTo: { value: o.to },
      uColor: { value: new THREE.Color(o.color) },
      uSpread: { value: o.spread },
      uConverge: { value: o.converge },
      uSpeed: { value: o.speed },
      uSize: { value: o.size },
      uSpin: { value: o.spin ?? 0 },
    },
    ...add,
  })

export const gridMat = (color: string, cell = 2, alpha = 1) =>
  new THREE.ShaderMaterial({
    vertexShader: S.holoVert,
    fragmentShader: S.gridFrag,
    uniforms: { uColor: { value: new THREE.Color(color) }, uCell: { value: cell }, uFade: { value: 60 }, uAlpha: { value: alpha } },
    extensions: { derivatives: true } as never,
    ...add,
  })
