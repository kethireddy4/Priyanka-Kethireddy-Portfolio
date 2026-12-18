import { useEffect, useRef } from 'react'
import { pointer, prefersReducedMotion } from '../lib/env'

const FRAG = `precision mediump float;
uniform vec2 r; uniform float t, s; uniform vec2 m;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,v=0.;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/r; float asp=r.x/r.y;
  vec2 p=(uv-.5)*vec2(asp,1.)*2.4; vec2 mm=(m-.5)*vec2(asp,1.)*2.4; float tt=t*.05;
  vec2 q=vec2(fbm(p+tt),fbm(p+vec2(5.2,1.3)-tt));
  vec2 w=vec2(fbm(p+3.*q+vec2(1.7,9.2)+tt*1.4),fbm(p+3.*q+vec2(8.3,2.8)-tt));
  float f=fbm(p+3.*w)+exp(-length(p-mm)*1.5)*.38;
  vec3 col=mix(vec3(.02,.03,.09),vec3(.16,.48,1.),smoothstep(.25,.8,f));
  col=mix(col,vec3(.47,.33,1.),smoothstep(.4,.95,length(q))*.75);
  col=mix(col,mix(vec3(0.,.9,1.),vec3(.93,.28,.6),s),smoothstep(.55,1.,w.x)*.6);
  col*=.4+.6*f;
  vec2 g=abs(fract(p*3.2+vec2(0.,tt*3.))-.5); col+=smoothstep(.485,.5,max(g.x,g.y))*.045*vec3(.3,.7,1.);
  col*=.25+.75*smoothstep(1.5,.15,length(uv-.5)*1.25);
  gl_FragColor=vec4(col*.3,1.);
}`

type P = { x: number; y: number; vx: number; vy: number; hue: number }
type Pk = { a: number; b: number; u: number }

/** Living background: a domain-warped GLSL aurora that follows the cursor and drifts hue with scroll, plus a drifting node mesh carrying data packets. */
export default function LivingBackground() {
  const glRef = useRef<HTMLCanvasElement>(null)
  const meshRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const reduce = prefersReducedMotion()
    const mobile = window.innerWidth < 820
    const mx = { x: 0.5, y: 0.5 }
    let raf = 0
    let visible = true
    const onVis = () => { visible = !document.hidden; cancelAnimationFrame(raf); if (visible) raf = requestAnimationFrame(frame) }
    document.addEventListener('visibilitychange', onVis)

    // ── shader layer ──
    const c = glRef.current!
    const g = c.getContext('webgl', { antialias: false, powerPreference: 'low-power' })
    let draw: ((t: number, s: number) => void) | null = null
    let onGlResize: (() => void) | null = null
    const glObjects: { shaders: WebGLShader[]; program: WebGLProgram | null; buf: WebGLBuffer | null } = { shaders: [], program: null, buf: null }
    // If the browser drops the GPU context, stop drawing instead of throwing every frame.
    const onLost = (e: Event) => { e.preventDefault(); draw = null }
    c.addEventListener('webglcontextlost', onLost)
    if (g) {
      const mk = (type: number, src: string) => { const sh = g.createShader(type)!; g.shaderSource(sh, src); g.compileShader(sh); glObjects.shaders.push(sh); return sh }
      const pr = g.createProgram()!
      glObjects.program = pr
      g.attachShader(pr, mk(g.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'))
      g.attachShader(pr, mk(g.FRAGMENT_SHADER, FRAG))
      g.linkProgram(pr)
      if (g.getProgramParameter(pr, g.LINK_STATUS)) {
        g.useProgram(pr)
        const buf = g.createBuffer()
        glObjects.buf = buf
        g.bindBuffer(g.ARRAY_BUFFER, buf)
        g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW)
        const loc = g.getAttribLocation(pr, 'p')
        g.enableVertexAttribArray(loc)
        g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0)
        const U = { r: g.getUniformLocation(pr, 'r'), t: g.getUniformLocation(pr, 't'), s: g.getUniformLocation(pr, 's'), m: g.getUniformLocation(pr, 'm') }
        const size = () => {
          const k = mobile ? 0.35 : 0.5
          c.width = Math.max(2, Math.floor(window.innerWidth * k))
          c.height = Math.max(2, Math.floor(window.innerHeight * k))
          g.viewport(0, 0, c.width, c.height)
        }
        size()
        onGlResize = size
        window.addEventListener('resize', size)
        draw = (t, s) => {
          mx.x += ((pointer.x * 0.5 + 0.5) - mx.x) * 0.04
          mx.y += ((pointer.y * 0.5 + 0.5) - mx.y) * 0.04
          g.uniform2f(U.r, c.width, c.height); g.uniform1f(U.t, t * 0.001); g.uniform1f(U.s, s); g.uniform2f(U.m, mx.x, mx.y)
          g.drawArrays(g.TRIANGLES, 0, 3)
        }
      }
    }

    // ── node mesh layer ──
    const mc = meshRef.current!
    const ctx = mc.getContext('2d')
    if (!ctx) return () => { c.removeEventListener('webglcontextlost', onLost); document.removeEventListener('visibilitychange', onVis); if (onGlResize) window.removeEventListener('resize', onGlResize) }
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    let W = 0, H = 0
    const N = mobile ? 38 : 84
    const nodes: P[] = []
    const packets: Pk[] = []
    const size2 = () => {
      W = window.innerWidth; H = window.innerHeight
      mc.width = W * dpr; mc.height = H * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    size2()
    window.addEventListener('resize', size2)
    for (let i = 0; i < N; i++) nodes.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35, hue: Math.random() })
    for (let i = 0; i < (mobile ? 14 : 34); i++) packets.push({ a: (Math.random() * N) | 0, b: (Math.random() * N) | 0, u: Math.random() })
    const LINK = mobile ? 120 : 150

    const mesh = (move: boolean) => {
      ctx.clearRect(0, 0, W, H)
      ctx.globalCompositeOperation = 'lighter'
      const px = (pointer.x * 0.5 + 0.5) * W, py = (1 - (pointer.y * 0.5 + 0.5)) * H
      for (const p of nodes) {
        if (move) {
          const dx = px - p.x, dy = py - p.y, d = Math.hypot(dx, dy)
          if (d < 220 && d > 1) { p.vx += (dx / d) * 0.012; p.vy += (dy / d) * 0.012 }
          p.vx *= 0.995; p.vy *= 0.995
          p.x += p.vx; p.y += p.vy
          if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20
          if (p.y < -20) p.y = H + 20; if (p.y > H + 20) p.y = -20
        }
      }
      for (let i = 0; i < N; i++) {
        const a = nodes[i]
        for (let j = i + 1; j < N; j++) {
          const b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y)
          if (d < LINK) {
            ctx.strokeStyle = `rgba(${a.hue > 0.5 ? '121,85,255' : '0,229,255'},${(1 - d / LINK) * 0.12})`
            ctx.lineWidth = 1
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
          }
        }
        ctx.fillStyle = a.hue > 0.5 ? 'rgba(168,85,247,.45)' : 'rgba(0,229,255,.45)'
        ctx.beginPath(); ctx.arc(a.x, a.y, 1.6, 0, 6.283); ctx.fill()
      }
      for (const k of packets) {
        const a = nodes[k.a], b = nodes[k.b]
        if (move) k.u += 0.012
        if (k.u >= 1 || Math.hypot(a.x - b.x, a.y - b.y) > LINK) { k.a = (Math.random() * N) | 0; k.b = (Math.random() * N) | 0; k.u = 0; continue }
        const x = a.x + (b.x - a.x) * k.u, y = a.y + (b.y - a.y) * k.u
        ctx.fillStyle = 'rgba(255,255,255,.7)'
        ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 6.283); ctx.fill()
        ctx.fillStyle = 'rgba(0,229,255,.1)'
        ctx.beginPath(); ctx.arc(x, y, 7, 0, 6.283); ctx.fill()
      }
    }

    function frame(t: number) {
      if (!visible) return
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      draw?.(t, Math.min(1, window.scrollY / max))
      mesh(true)
      if (!reduce) raf = requestAnimationFrame(frame)
    }
    if (reduce) { draw?.(2000, 0); mesh(false) } else raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('resize', size2)
      if (onGlResize) window.removeEventListener('resize', onGlResize)
      c.removeEventListener('webglcontextlost', onLost)
      // Free GPU objects (the context itself is kept so a StrictMode re-mount can reuse the same canvas).
      if (g && !g.isContextLost()) {
        glObjects.shaders.forEach((sh) => g.deleteShader(sh))
        if (glObjects.program) g.deleteProgram(glObjects.program)
        if (glObjects.buf) g.deleteBuffer(glObjects.buf)
      }
    }
  }, [])

  return (
    <div className="pointer-events-none fixed inset-0 z-0 bg-[#050816]" aria-hidden="true">
      <canvas ref={glRef} className="absolute inset-0 h-full w-full" />
      <canvas ref={meshRef} className="absolute inset-0 h-full w-full" />
    </div>
  )
}
