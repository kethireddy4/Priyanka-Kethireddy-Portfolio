import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { BrainCircuit, CalendarDays, Cloud, Code2, Compass, GraduationCap, MapPin } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { aboutCards, journey, profile } from '../data/content'
import { Chip, Eyebrow, Lines, Reveal, spotProps } from './primitives'

gsap.registerPlugin(ScrollTrigger)

const icons = { edu: GraduationCap, code: Code2, cloud: Cloud, role: BrainCircuit, interest: Compass }
const accents = ['#38e1ff', '#7aa8ff', '#9a7cff', '#34e0b0', '#ffd25a']

export function About() {
  const line = useRef<HTMLDivElement>(null)
  const wrap = useRef<HTMLOListElement>(null)
  useEffect(() => {
    if (!line.current || !wrap.current) return
    const ctx = gsap.context(() => {
      gsap.fromTo(line.current, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: wrap.current, start: 'top 70%', end: 'bottom 60%', scrub: 0.6 } })
      gsap.utils.toArray<HTMLElement>('.j-item').forEach((el) => {
        gsap.fromTo(el, { opacity: 0.25, x: 16 }, { opacity: 1, x: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 80%', toggleActions: 'play none none reverse' } })
      })
    })
    return () => ctx.revert()
  }, [])
  return (
    <section id="about" aria-label="About" className="safe relative z-10 mx-auto max-w-[1400px] px-5 py-28 md:px-10 md:py-44">
      <Eyebrow n="01">About me</Eyebrow>
      <h2 className="title-lg mt-6 max-w-5xl">
        <Lines lines={[<span key="a">Data engineering,</span>, <span key="b" className="aurora-text">grounded in <span className="serif">computer science.</span></span>]} />
      </h2>
      <Reveal delay={0.1} className="mt-8">
        <p className="lead">{profile.summary}</p>
      </Reveal>

      <div className="mt-16 grid gap-5 md:mt-24 md:grid-cols-6">
        {aboutCards.map((c, i) => {
          const Icon = icons[c.k as keyof typeof icons]
          const span = ['md:col-span-3', 'md:col-span-3', 'md:col-span-2', 'md:col-span-2', 'md:col-span-2'][i]
          return (
            <Reveal key={c.k} delay={i * 0.06} className={span}>
              <article {...spotProps(`${accents[i]}2b`)} className="glass glass-edge spot group h-full rounded-3xl p-8 md:p-10" style={{ ['--edge' as string]: `${accents[i]}aa`, ['--edge2' as string]: `${accents[(i + 2) % 5]}66`, ['--spot' as string]: `${accents[i]}26` }}>
                <span className="mb-7 grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] transition group-hover:scale-110" style={{ color: accents[i] }}>
                  <Icon size={27} />
                </span>
                <h3 className="t-card-title text-white">{c.title}</h3>
                <p className="t-body mt-3.5">{c.text}</p>
              </article>
            </Reveal>
          )
        })}
      </div>

      <div className="mt-24 grid gap-10 md:mt-36 md:grid-cols-[1fr_1.4fr]">
        <Reveal>
          <p className="label">Timeline</p>
          <h3 className="title-md mt-4">From the classroom <span className="serif">to the cloud.</span></h3>
        </Reveal>
        <div className="relative ml-2 pl-12">
          <div className="absolute bottom-2 left-0 top-2 w-px bg-white/10" aria-hidden="true" />
          <div ref={line} className="absolute bottom-2 left-0 top-2 w-px origin-top bg-gradient-to-b from-cyan-300 via-blue-400 to-violet-400 shadow-[0_0_14px_#38e1ff]" aria-hidden="true" />
        <ol ref={wrap} aria-label="Education and career timeline">
          {journey.map((j) => (
            <li key={j.title} className="j-item relative pb-12 last:pb-0">
              <span className={`absolute -left-[56px] top-2 h-4 w-4 rounded-full ${j.now ? 'pulse-dot bg-emerald-400' : 'bg-cyan-300 shadow-[0_0_14px_#38e1ff]'}`} aria-hidden="true" />
              <p className="t-meta text-cyan-200 uppercase">{j.when}</p>
              <h4 className={`t-tl-title mt-1.5 ${j.now ? 'aurora-text !text-[clamp(1.3rem,1.8vw,1.65rem)]' : 'text-white'}`}>{j.title}</h4>
              <p className="t-tl-text mt-1">{j.text}</p>
            </li>
          ))}
        </ol>
        </div>
      </div>
    </section>
  )
}

export function Experience() {
  return (
    <section id="experience" aria-label="Experience" className="safe relative z-10 mx-auto flex min-h-svh max-w-[1400px] flex-col justify-center px-5 py-28 md:px-10 md:py-40">
      <Eyebrow n="02">Professional experience</Eyebrow>
      <h2 className="title-lg mt-6">
        <Lines lines={[<span key="a">Where I work</span>, <span key="b" className="serif aurora-text">right now.</span>]} />
      </h2>
      <Reveal delay={0.1} className="mt-14 md:mt-20">
        <article className="glass glass-edge relative overflow-hidden rounded-[2rem] p-8 md:p-14" style={{ ['--edge' as string]: 'rgba(52,224,176,.8)', ['--edge2' as string]: 'rgba(90,140,255,.6)' }}>
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" aria-hidden="true" />
          <div className="grid gap-10 md:grid-cols-[1.1fr_1fr] md:gap-16">
            <div>
              <Chip color="#34e0b0" glow>
                <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-emerald-300" /> Present
              </Chip>
              <h3 className="display-xl mt-7 !text-[clamp(3rem,7vw,6.2rem)] !leading-[0.95]">
                <span className="silver-text uppercase">{profile.title}</span>
              </h3>
              <p className="font-display mt-5 font-semibold uppercase tracking-[0.02em] text-cyan-200" style={{ fontSize: 'clamp(1.9rem,3.8vw,3.4rem)', lineHeight: 1.1 }}>{profile.company}</p>
              <ul className="mt-7 space-y-3">
                <li className="flex items-center gap-3 font-medium uppercase tracking-[0.1em] text-slate-50" style={{ fontSize: 'clamp(1.1rem,1.6vw,1.5rem)' }}><MapPin size={26} className="text-cyan-300" aria-hidden="true" /> {profile.location}</li>
                <li className="t-body flex items-center gap-3"><CalendarDays size={24} className="text-cyan-300" aria-hidden="true" /> Joined {profile.joined}</li>
              </ul>
            </div>
            <div className="border-white/10 md:border-l md:pl-14">
              <p className="label">What I'm working with</p>
              <p className="t-body mt-4">
                Working on OASIS DATALAKE following Medallion Architecture, handling the LIMS data source handover, with AWS data engineering services and PySpark.
              </p>
              <ul className="mt-8 space-y-6">
                <li className="flex items-baseline gap-4"><span className="t-meta text-amber-300">01</span><span><span className="t-card-title gold-text block">OASIS DATALAKE</span><span className="t-body-sm mt-1 block">LIMS data source handover, Medallion Architecture</span></span></li>
                <li className="flex items-baseline gap-4"><span className="t-meta text-cyan-300">02</span><span><span className="t-card-title aurora-text block">VEDA</span><span className="t-body-sm mt-1 block">AI-assisted document workflow on AWS</span></span></li>
              </ul>
            </div>
          </div>
        </article>
      </Reveal>
    </section>
  )
}
