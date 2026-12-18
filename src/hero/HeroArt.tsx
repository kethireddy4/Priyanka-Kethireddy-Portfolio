import { useEffect, useRef } from 'react'
import { pointer, prefersReducedMotion } from '../lib/env'

function Coins({ x, a, b, n }: { x: number; a: string; b: string; n: number }) {
  return (
    <g>
      {Array.from({ length: n }, (_, k) => {
        const y = 46 - k * 9
        return (
          <g key={k} className="coin" style={{ animationDelay: `${(x / 70) * 0.4 + k * 0.15}s` }}>
            <path d={`M${x - 17} ${y}v6a17 6 0 0 0 34 0v-6`} fill={b} />
            <ellipse cx={x} cy={y} rx="17" ry="6" fill={a} />
          </g>
        )
      })}
    </g>
  )
}

function Card({ cls, style, title, children }: { cls: string; style: React.CSSProperties; title: string; children: React.ReactNode }) {
  return (
    <div className="absolute" style={style} data-depth>
      <div className={`holo ${cls}`}>
        <p className="font-display mb-1 text-[clamp(.62rem,.95vw,.9rem)] font-semibold text-white">{title}</p>
        {children}
      </div>
    </div>
  )
}

/** The banner artwork: photo in a glowing data circle, orbiting rings and three live, animated holographic cards. */
export default function HeroArt() {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (prefersReducedMotion()) return
    let raf = 0, x = 0, y = 0
    const el = root.current
    const tick = () => {
      x += (pointer.x - x) * 0.06; y += (pointer.y - y) * 0.06
      el?.style.setProperty('--px', x.toFixed(3)); el?.style.setProperty('--py', y.toFixed(3))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])
  return (
    <div ref={root} className="hero-art relative mx-auto w-full max-w-[720px]" style={{ aspectRatio: '1 / 1.06' }} role="img" aria-label="Live Data Pipeline, Cloud Infrastructure and Medallion Architecture panels around a PK data core">
      <div className="absolute" style={{ left: '13%', top: '5%', width: '78%', aspectRatio: '1' }} data-depth>
        <div className="orbit o1"><i /></div>
        <div className="orbit o2"><i /></div>
        <div className="circle-glow" />
      </div>

      <div className="absolute" style={{ left: '22%', top: '14%', width: '62%', aspectRatio: '1', ['--d' as string]: 10 }} data-depth>
        <svg viewBox="0 0 400 400" className="core block w-full" aria-hidden="true">
          <defs>
            <linearGradient id="pkc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset=".5" stopColor="#7ff0ff" /><stop offset="1" stopColor="#9a8cff" /></linearGradient>
            <radialGradient id="pkb"><stop offset="0" stopColor="#1f5fe0" stopOpacity=".85" /><stop offset="1" stopColor="#050d3a" stopOpacity=".9" /></radialGradient>
          </defs>
          <g className="spin" style={{ transformOrigin: '200px 200px', animationDuration: '40s' }}>
            <polygon points="200,28 349,114 349,286 200,372 51,286 51,114" fill="none" stroke="#3b82ff" strokeOpacity=".8" strokeWidth="2" strokeDasharray="10 8" />
            {[[200, 28], [349, 114], [349, 286], [200, 372], [51, 286], [51, 114]].map(([x, y], i) => (<g key={i}><line x1={x} y1={y} x2="200" y2="200" stroke="#2de2ff" strokeOpacity=".25" /><circle className="led" cx={x} cy={y} r="7" fill="#2de2ff" style={{ animationDelay: `${i * 0.3}s` }} /></g>))}
          </g>
          <g className="spin" style={{ transformOrigin: '200px 200px', animationDuration: '26s', animationDirection: 'reverse' }}>
            <circle cx="200" cy="200" r="118" fill="none" stroke="#a78bff" strokeOpacity=".7" strokeWidth="2" strokeDasharray="3 12" />
            <circle cx="200" cy="82" r="6" fill="#f0b45c" /><circle cx="318" cy="200" r="5" fill="#7ae8ff" />
          </g>
          <circle cx="200" cy="200" r="92" fill="url(#pkb)" stroke="#5aa0ff" strokeWidth="2" />
          <text x="200" y="228" textAnchor="middle" fontSize="84" fontWeight="800" fill="url(#pkc)" style={{ fontFamily: 'var(--font-display)', letterSpacing: '-0.04em' }}>PK</text>
        </svg>
      </div>

      <Card cls="f1" title="Data Pipeline" style={{ left: '-3%', top: '9%', width: '36%', ['--d' as string]: -22 }}>
        <svg viewBox="0 0 200 58" className="w-full" aria-hidden="true">
          <ellipse cx="20" cy="14" rx="14" ry="5.5" fill="#6cc4ff" /><path d="M6 14v26c0 3 6 5.5 14 5.5s14-2.5 14-5.5V14c0 3-6 5.5-14 5.5S6 17 6 14z" fill="#1f74ec" />
          <path d="M42 30h30" className="dash" stroke="#2de2ff" strokeWidth="2.4" fill="none" strokeDasharray="5 4" />
          <g className="spin" style={{ transformOrigin: '100px 30px' }}><circle cx="100" cy="30" r="14" fill="none" stroke="#3aa6ff" strokeWidth="7" strokeDasharray="6 4.5" /><circle cx="100" cy="30" r="8" fill="#3aa6ff" /><circle cx="100" cy="30" r="3.5" fill="#06143a" /></g>
          <path d="M126 30h20" className="dash" stroke="#2de2ff" strokeWidth="2.4" fill="none" strokeDasharray="5 4" />
          {[0, 1, 2].map((i) => (<rect key={i} className="bar" x={156 + i * 13} y={22 - i * 6} width="9" height={26 + i * 6} rx="2" fill="#3fb6ff" style={{ animationDelay: `${i * 0.25}s` }} />))}
        </svg>
      </Card>

      <Card cls="f2" title="Cloud Infrastructure" style={{ right: '-3%', top: '4%', width: '36%', ['--d' as string]: -26 }}>
        <svg viewBox="0 0 200 74" className="w-full" aria-hidden="true">
          {[10, 170].map((x) => (<g key={x}><rect x={x} y="6" width="22" height="62" rx="3" fill="#10389c" stroke="#3b82ff" />{[0, 1, 2, 3].map((k) => (<circle key={k} className="led" cx={x + 11} cy={16 + k * 14} r="2.4" fill="#2de2ff" style={{ animationDelay: `${k * 0.35 + (x > 100 ? 0.2 : 0)}s` }} />))}</g>))}
          <g fill="#eaf5ff"><circle cx="78" cy="38" r="14" /><circle cx="98" cy="28" r="19" /><circle cx="122" cy="38" r="14" /><rect x="78" y="38" width="58" height="14" rx="7" /></g>
          {[90, 102, 114].map((x, i) => (<path key={x} className="up" d={`M${x} 54V40m-4 4l4-5 4 5`} stroke="#1a6bff" strokeWidth="2.4" fill="none" strokeLinecap="round" style={{ animationDelay: `${i * 0.3}s` }} />))}
        </svg>
      </Card>

      <Card cls="f3" title="Medallion Architecture" style={{ right: '-7%', bottom: '24%', width: '42%', ['--d' as string]: -16 }}>
        <svg viewBox="0 0 210 60" className="w-full" aria-hidden="true">
          <Coins x={26} a="#ffc27a" b="#d9842c" n={3} /><Coins x={105} a="#ffffff" b="#aeb9d6" n={3} /><Coins x={184} a="#ffe36a" b="#e0b400" n={3} />
          <path d="M52 34h26M131 34h26" className="dash" stroke="#2de2ff" strokeWidth="2.4" fill="none" strokeDasharray="5 4" />
        </svg>
        <div className="mt-1 flex justify-between text-[clamp(.6rem,.85vw,.8rem)] font-semibold"><span className="text-orange-300">Bronze</span><span className="text-white">Silver</span><span className="text-yellow-300">Gold</span></div>
      </Card>

      {[['14%', '34%', 10, 0], ['70%', '30%', 7, 1.2], ['22%', '62%', 8, 2.1], ['84%', '58%', 6, 0.6]].map(([l, t, s, d], i) => (
        <i key={i} className="spark" style={{ left: l as string, top: t as string, width: s as number, height: s as number, animationDelay: `${d}s` }} />
      ))}
      <svg className="gem g1" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l15 10v14L20 37 5 27V13z M5 13l15 10 15-10M20 23v14" fill="none" stroke="#7ae8ff" strokeWidth="1.6" /></svg>
      <svg className="gem g2" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2l16 18-16 18L4 20z M4 20h32M20 2v36" fill="none" stroke="#b9a8ff" strokeWidth="1.6" /></svg>
    </div>
  )
}
