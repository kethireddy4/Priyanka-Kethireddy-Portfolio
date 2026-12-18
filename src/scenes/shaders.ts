/* GLSL used by every environment. ShaderMaterial in three injects the precision header and
   the projection/model uniforms, so only custom uniforms are declared here. */

export const NOISE = /* glsl */ `
float hash11(float n){ return fract(sin(n)*43758.5453123); }
float hash31(vec3 p){ p=fract(p*0.3183099+.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vnoise(vec3 x){
  vec3 i=floor(x); vec3 f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(hash31(i),hash31(i+vec3(1,0,0)),f.x),
                 mix(hash31(i+vec3(0,1,0)),hash31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash31(i+vec3(0,0,1)),hash31(i+vec3(1,0,1)),f.x),
                 mix(hash31(i+vec3(0,1,1)),hash31(i+vec3(1,1,1)),f.x),f.y),f.z);
}
float fbm(vec3 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*vnoise(p); p=p*2.03+vec3(1.7,9.2,3.1); a*=.5; } return s; }
vec3 flowField(vec3 p,float t){
  return vec3(sin(p.y*1.3+t*.7)+sin(p.z*.9-t*.5),
              sin(p.z*1.1+t*.6)+sin(p.x*.8+t*.4),
              sin(p.x*1.2-t*.5)+sin(p.y*.7+t*.8));
}
`

/* ---------- Atmospheric dust: an endless volume that wraps around the camera ---------- */
export const dustVert = /* glsl */ `
uniform float uTime; uniform float uPixel; uniform float uMotion; uniform vec3 uCam; uniform vec3 uBox; uniform vec2 uPtr; uniform float uBoost;
attribute float aSeed; attribute float aSize;
varying float vA; varying vec3 vC;
${NOISE}
void main(){
  vec3 q = (position - uCam)/uBox;
  vec3 f = fract(q + .5) - .5;
  vec3 base = uCam + f*uBox;
  vec3 p = base + flowField(base*0.12 + aSeed*9., uTime*0.25*uMotion)*1.7;
  p.xy += uPtr*(.4+aSeed*2.6);            // depth-dependent pointer parallax
  vec4 mv = modelViewMatrix*vec4(p,1.);
  float dist = -mv.z;
  float near = smoothstep(16.,3.,dist);
  float tw = .65+.35*sin(uTime*uMotion*(.6+aSeed*2.)+aSeed*50.);
  float size = aSize*(1.+near*7.)*1.25;
  gl_PointSize = clamp(size*uPixel*(60./max(dist,1.)),1.,110.);
  float edge = (1.-smoothstep(.34,.5,abs(f.z)))*(1.-smoothstep(.36,.5,abs(f.x)))*(1.-smoothstep(.36,.5,abs(f.y)));
  vA = tw*edge*(1.-near*.82)*smoothstep(.4,4.,dist)*uBoost*(.75+.5*aSeed);
  float h = fract(aSeed*7.13);
  vec3 c1=vec3(.25,.8,1.), c2=vec3(.3,.45,1.), c3=vec3(.62,.38,1.), c4=vec3(.85,.9,1.);
  vC = h<.35 ? c1 : (h<.6 ? c2 : (h<.8 ? c3 : c4));
  gl_Position = projectionMatrix*mv;
}`
export const dustFrag = /* glsl */ `
varying float vA; varying vec3 vC;
void main(){
  float d = length(gl_PointCoord-.5);
  if(d>.5) discard;
  float a = pow(1.-d*2.,1.8);
  float ring = smoothstep(.5,.42,d)*smoothstep(.3,.45,d)*.25;
  gl_FragColor = vec4(vC*2.1*(a+ring), min(1.,(a+ring)*vA*1.35));
}`

/* ---------- Nebula sky dome ---------- */
export const domeVert = /* glsl */ `
varying vec3 vDir;
void main(){ vDir = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`
export const domeFrag = /* glsl */ `
uniform float uTime; uniform float uMotion; uniform vec3 uA; uniform vec3 uB; uniform vec3 uC; uniform vec3 uCamPos;
varying vec3 vDir;
${NOISE}
void main(){
  vec3 d = normalize(vDir);
  vec3 q = d*2.1 + vec3(uCamPos.z*0.0006, uCamPos.x*0.002, uTime*0.012*uMotion);
  float n  = fbm(q);
  float n2 = fbm(d*4.2 + vec3(5., uTime*0.01*uMotion, 1.) + n*.8);
  float band = smoothstep(.32,.88,n)*.62 + smoothstep(.45,.95,n2)*.38;
  vec3 col = mix(uA, uB, smoothstep(.2,.8,n2));
  col = mix(col, uC, smoothstep(.55,1.,n)*.65);
  col *= band*.95 + .03;
  float horizon = 1.-abs(d.y);
  col += uA*pow(horizon,5.)*.14;
  vec3 sd = d*210.; vec3 id = floor(sd);
  float h = hash31(id);
  float star = step(.9972,h)*smoothstep(.5,.0,length(fract(sd)-.5))*(.5+.5*sin(uTime*uMotion*(1.+h*4.)+h*90.));
  gl_FragColor = vec4(col + star*vec3(.75,.88,1.)*1.6, 1.);
}`

/* ---------- Neural filaments (organic displacement + travelling pulses) ---------- */
export const filamentVert = /* glsl */ `
uniform float uTime; uniform float uAmp; uniform float uMotion;
attribute float aT; attribute float aSeed;
varying float vT; varying float vSeed;
${NOISE}
void main(){
  vec3 p = position + flowField(position*0.35, uTime*uMotion*.5)*uAmp;
  vT = aT; vSeed = aSeed;
  gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.);
}`
export const filamentFrag = /* glsl */ `
uniform float uTime; uniform float uMotion; uniform float uHi; uniform float uBase; uniform vec3 uColA; uniform vec3 uColB; uniform float uBoost;
varying float vT; varying float vSeed;
void main(){
  float sp = .07+.16*fract(vSeed*7.31);
  float x = fract(vT - uTime*uMotion*sp + vSeed*3.7);
  float p = smoothstep(0.,.03,x)*smoothstep(.3,.03,x);
  vec3 col = mix(uColA,uColB,fract(vSeed*3.1));
  float base = uBase*(.55+.45*sin(vT*6.28+vSeed*10.+uTime*uMotion));
  float I = (base + p*(2.8+uHi*2.2))*uBoost;
  gl_FragColor = vec4(col*I, clamp(I,0.,1.)*.9);
}`

/* ---------- Neural nodes: glowing billboard cores ---------- */
export const nodeVert = /* glsl */ `
uniform float uTime; uniform float uMotion; uniform float uPixel; uniform float uAmp; uniform float uBoost;
attribute float aSeed; attribute float aSize;
varying float vP; varying vec3 vC;
${NOISE}
void main(){
  vec3 p = position + flowField(position*0.35,uTime*uMotion*.5)*uAmp;
  vec4 mv = modelViewMatrix*vec4(p,1.);
  float pulse = .5+.5*sin(uTime*uMotion*(1.2+aSeed*2.)+aSeed*40.);
  vP = pulse;
  gl_PointSize = clamp(aSize*(.8+.5*pulse)*uPixel*(30./max(-mv.z,1.)),1.,160.);
  float h = fract(aSeed*5.17);
  vC = (h<.5 ? vec3(.2,.85,1.) : (h<.8 ? vec3(.35,.5,1.) : vec3(.7,.4,1.)))*uBoost;
  gl_Position = projectionMatrix*mv;
}`
export const nodeFrag = /* glsl */ `
varying float vP; varying vec3 vC; uniform float uHi;
void main(){
  float d = length(gl_PointCoord-.5)*2.;
  if(d>1.) discard;
  float core = smoothstep(.2,0.,d);
  float halo = pow(max(1.-d,0.),2.6);
  vec3 col = vC*(halo*(1.1+uHi)+core*3.)+vec3(core*1.6);
  gl_FragColor = vec4(col, clamp(halo*.9+core,0.,1.));
}`

/* ---------- Plasma heart (living organism core) ---------- */
export const coreVert = /* glsl */ `
uniform float uTime; uniform float uMotion;
varying vec3 vN; varying vec3 vV; varying vec3 vP;
${NOISE}
void main(){
  vec3 p = position;
  float n = fbm(p*1.6 + uTime*uMotion*.2);
  p += normal*((n-.5)*.6 + .05*sin(uTime*uMotion*1.8));
  vP = position;
  vec4 mv = modelViewMatrix*vec4(p,1.);
  vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix*mv;
}`
export const coreFrag = /* glsl */ `
uniform float uTime; uniform float uMotion; uniform vec3 uColA; uniform vec3 uColB; uniform vec3 uColC;
varying vec3 vN; varying vec3 vV; varying vec3 vP;
${NOISE}
void main(){
  float f = pow(1.-abs(dot(normalize(vN),normalize(vV))),2.2);
  float n = fbm(vP*2.6 + uTime*uMotion*.3);
  float veins = pow(1.-abs(n*2.-1.),7.);
  vec3 col = uColA*veins*3.2 + uColB*f*2.4 + uColC*n*.4;
  float a = clamp(veins*.9+f*.85+.1,0.,1.);
  gl_FragColor = vec4(col,a);
}`

/* ---------- Hologram (fresnel + scanlines) ---------- */
export const holoVert = /* glsl */ `
varying vec3 vN; varying vec3 vV; varying vec3 vW; varying vec2 vUv;
void main(){
  vec4 wp = modelMatrix*vec4(position,1.);
  vec4 mv = viewMatrix*wp;
  vW = wp.xyz; vUv = uv;
  vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix*mv;
}`
export const holoFrag = /* glsl */ `
uniform vec3 uColor; uniform float uOpacity; uniform float uPow; uniform float uActive; uniform float uTime; uniform float uMotion;
varying vec3 vN; varying vec3 vV; varying vec3 vW;
void main(){
  float f = pow(1.-abs(dot(normalize(vN),normalize(vV))), uPow);
  float scan = .5+.5*sin(vW.y*16. - uTime*uMotion*2.2);
  float a = (f*.9 + .09 + scan*.06)*uOpacity*(1.+uActive*.9);
  vec3 col = uColor*(1.1+f*2.4+uActive*1.8);
  gl_FragColor = vec4(col, clamp(a,0.,1.));
}`

/* ---------- Conduit tubes with flowing energy ---------- */
export const conduitVert = /* glsl */ `
varying vec2 vUv; varying vec3 vN; varying vec3 vV;
void main(){
  vUv = uv;
  vec4 mv = modelViewMatrix*vec4(position,1.);
  vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix*mv;
}`
export const conduitFrag = /* glsl */ `
uniform vec3 uColA; uniform vec3 uColB; uniform float uTime; uniform float uMotion; uniform float uActive; uniform float uSpeed; uniform float uBase;
varying vec2 vUv; varying vec3 vN; varying vec3 vV;
void main(){
  float x = fract(vUv.x*3. - uTime*uMotion*uSpeed);
  float p = smoothstep(0.,.05,x)*smoothstep(.34,.05,x);
  float rim = pow(1.-abs(dot(normalize(vN),normalize(vV))),2.);
  vec3 col = mix(uColA,uColB,vUv.x);
  float I = uBase*(.6+rim*1.3) + p*(2.4+uActive*2.6) + uActive*.7;
  gl_FragColor = vec4(col*I, clamp(I*.75,0.,1.));
}`

/* ---------- Light shaft (volumetric cone) ---------- */
export const shaftFrag = /* glsl */ `
uniform vec3 uColor; uniform float uTime; uniform float uMotion; uniform float uPower;
varying vec2 vUv; varying vec3 vN; varying vec3 vV;
void main(){
  float facing = pow(abs(dot(normalize(vN),normalize(vV))), 1.4);
  float shimmer = .85+.15*sin(vUv.x*40.+uTime*uMotion*1.4);
  float a = pow(vUv.y,1.6)*facing*shimmer*uPower;
  gl_FragColor = vec4(uColor*(.8+a*2.), a);
}`

/* ---------- Data panel: scrolling rows of "records" ---------- */
export const panelFrag = /* glsl */ `
uniform vec3 uColor; uniform float uTime; uniform float uMotion; uniform float uActive;
varying vec2 vUv;
${NOISE}
void main(){
  float rows = 14.;
  float id = floor(vUv.y*rows);
  float inRow = step(.2,fract(vUv.y*rows))*step(fract(vUv.y*rows),.6);
  float len = .2+.7*hash11(id*3.7+floor(uTime*uMotion*.4+id));
  float bar = inRow*step(vUv.x,len)*step(.07,vUv.x);
  float tick = inRow*step(.9,vUv.x)*step(vUv.x,.93);
  float frame = step(vUv.x,.012)+step(.988,vUv.x)+step(vUv.y,.012)+step(.988,vUv.y);
  float sweep = smoothstep(.06,0.,abs(fract(uTime*uMotion*.25)-vUv.y));
  float a = bar*.5 + tick*.6 + frame*.8 + .07 + sweep*.35;
  gl_FragColor = vec4(uColor*(1.3+uActive*1.2+sweep*1.5), clamp(a,0.,1.));
}`

/* ---------- Waveform panel (generic monitoring visual, not real metrics) ---------- */
export const waveFrag = /* glsl */ `
uniform vec3 uColor; uniform float uTime; uniform float uMotion; uniform float uActive;
varying vec2 vUv;
void main(){
  float t = uTime*uMotion;
  float y = .5 + .16*sin(vUv.x*14.+t*2.) + .09*sin(vUv.x*31.-t*3.1) + .05*sin(vUv.x*57.+t*1.3);
  float line = smoothstep(.022,0.,abs(vUv.y-y));
  float glow = smoothstep(.12,0.,abs(vUv.y-y))*.35;
  float grid = (step(fract(vUv.x*12.),.03)+step(fract(vUv.y*6.),.04))*.07;
  float frame = step(vUv.x,.012)+step(.988,vUv.x)+step(vUv.y,.02)+step(.98,vUv.y);
  float a = line + glow + grid + frame*.7 + .05;
  gl_FragColor = vec4(uColor*(1.5+uActive*1.2+line*1.5), clamp(a,0.,1.));
}`

/* ---------- Pulse disc (expanding rings: landing zones, activation) ---------- */
export const pulseFrag = /* glsl */ `
uniform vec3 uColor; uniform float uTime; uniform float uMotion; uniform float uActive; uniform float uRings;
varying vec2 vUv;
void main(){
  float r = length(vUv-.5)*2.;
  if(r>1.) discard;
  float w = abs(fract(r*uRings - uTime*uMotion*.45)-.5);
  float ring = smoothstep(.2,0.,w)*(1.-r);
  float edge = smoothstep(.97,.9,r)*smoothstep(.8,.97,r);
  float a = ring*.7 + edge*.6 + (1.-r)*.12;
  gl_FragColor = vec4(uColor*(1.2+uActive*1.5), clamp(a*(1.+uActive),0.,1.));
}`

/* ---------- Scan sheet (validation beam) ---------- */
export const scanFrag = /* glsl */ `
uniform vec3 uColor;
varying vec2 vUv;
void main(){
  float core = smoothstep(.5,.0,abs(vUv.x-.5))*smoothstep(.0,.15,vUv.y)*smoothstep(1.,.85,vUv.y);
  float line = pow(core,4.);
  gl_FragColor = vec4(uColor*(1.+line*3.), core*.5+line*.5);
}`

/* ---------- Generic flowing particles (ingestion, rising energy) ---------- */
export const flowVert = /* glsl */ `
uniform float uTime; uniform float uMotion; uniform float uPixel; uniform vec3 uFrom; uniform vec3 uTo;
uniform float uSpread; uniform float uConverge; uniform float uSpeed; uniform float uSize; uniform float uSpin;
attribute float aSeed; attribute vec3 aOff;
varying float vA;
void main(){
  float f = fract(aSeed + uTime*uMotion*uSpeed);
  vec3 off = aOff*uSpread*(1.-f*uConverge);
  float ang = f*uSpin*6.2831;
  off.xz = mat2(cos(ang),-sin(ang),sin(ang),cos(ang))*off.xz;
  vec3 p = mix(uFrom,uTo,f) + off;
  vec4 mv = modelViewMatrix*vec4(p,1.);
  gl_PointSize = clamp(uSize*uPixel*(40./max(-mv.z,1.)),1.,60.);
  vA = smoothstep(0.,.12,f)*smoothstep(1.,.8,f);
  gl_Position = projectionMatrix*mv;
}`
export const flowFrag = /* glsl */ `
uniform vec3 uColor; varying float vA;
void main(){
  float d = length(gl_PointCoord-.5)*2.;
  if(d>1.) discard;
  float a = pow(1.-d,2.);
  gl_FragColor = vec4(uColor*(1.+a*2.), a*vA);
}`

/* ---------- Floor grid (world-space, radial fade) ---------- */
export const gridFrag = /* glsl */ `
uniform vec3 uColor; uniform float uCell; uniform float uFade; uniform float uAlpha;
varying vec3 vW;
void main(){
  vec2 g = abs(fract(vW.xz/uCell - .5) - .5) / fwidth(vW.xz/uCell);
  float line = 1. - min(min(g.x,g.y), 1.);
  vec2 g2 = abs(fract(vW.xz/(uCell*5.) - .5) - .5) / fwidth(vW.xz/(uCell*5.));
  float major = 1. - min(min(g2.x,g2.y), 1.);
  float fade = 1. - smoothstep(0., uFade, length(vW.xz - vec2(0., 0.)));
  float a = (line*.25 + major*.55) * uAlpha;
  gl_FragColor = vec4(uColor*(1.2+major*1.4), a);
}`

/* ---------- Light trails: comets that streak through the volume around the camera ---------- */
export const trailVert = /* glsl */ `
uniform float uTime; uniform float uMotion; uniform vec3 uCam; uniform vec3 uBox; uniform float uBoost; uniform vec2 uPtr;
attribute float aEnd; attribute vec4 aSeed; attribute vec3 aDir;
varying float vA; varying vec3 vC;
void main(){
  float sp = 2.5 + aSeed.x*7.5;
  vec3 dir = normalize(aDir);
  vec3 q = (position + dir*uTime*uMotion*sp - uCam)/uBox;
  vec3 f = fract(q + .5) - .5;
  vec3 head = uCam + f*uBox;
  head.xy += uPtr*(.6+aSeed.y*2.4);
  float len = 2.5 + aSeed.z*8.;
  vec3 p = head - dir*len*(1.-aEnd);
  float edge = (1.-smoothstep(.38,.5,abs(f.z)))*(1.-smoothstep(.4,.5,abs(f.x)))*(1.-smoothstep(.4,.5,abs(f.y)));
  vA = edge*aEnd*(.4+.6*aSeed.w)*uBoost;
  float h = fract(aSeed.w*7.7);
  vC = h<.5 ? vec3(.25,.85,1.) : (h<.8 ? vec3(.4,.55,1.) : vec3(.72,.42,1.));
  gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.);
}`
export const trailFrag = /* glsl */ `
varying float vA; varying vec3 vC;
void main(){ gl_FragColor = vec4(vC*1.8, clamp(vA,0.,1.)); }`
