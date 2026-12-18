import { ArrowRight, Box, Mail, MapPin } from 'lucide-react'
import { profile } from '../data/content'
import { scrollToId } from '../lib/scroll'
import HeroArt from './HeroArt'

export default function HeroSection() {
  return (
    <section id="top" aria-label="Introduction" className="relative z-10 flex min-h-svh items-center overflow-x-clip px-[clamp(1.25rem,5vw,5rem)] pb-10 pt-24">
      <h1 className="sr-only">{profile.name} — {profile.title}, {profile.company}, {profile.location}</h1>
      <div className="mx-auto grid w-full max-w-[1500px] items-center gap-8 lg:grid-cols-[1.05fr_1fr]">
        <div>
          <p className="inline-flex items-center gap-3 rounded-full border border-white/20 bg-[#050816]/60 px-4 py-2 text-[.95rem] text-slate-100 backdrop-blur-md">
            <span className="pulse-dot h-3 w-3 rounded-full bg-emerald-400" aria-hidden="true" /> Open to Connect
          </p>
          <div aria-hidden="true" className="hn mt-7"><span className="hn1 block">PRIYANKA</span><span className="hn2 block">KETHIREDDY</span></div>
          <div aria-hidden="true" className="mt-5 flex items-center gap-4 text-[#6aa8ff]">
            <span className="h-px w-14 bg-gradient-to-r from-transparent to-[#3b82ff]" />
            <span className="font-display whitespace-nowrap text-[clamp(.85rem,1.7vw,1.5rem)] font-semibold tracking-[.26em] sm:tracking-[.5em]">DATA ENGINEER</span>
            <span className="h-px flex-1 bg-gradient-to-r from-[#3b82ff] to-transparent" />
          </div>
          <p className="font-display mt-8 flex items-center gap-3 text-[clamp(1.3rem,2vw,1.9rem)] font-medium text-white"><Box className="text-cyan-300" size={32} aria-hidden="true" /> LOWCODE LABS</p>
          <p className="mt-3 flex items-center gap-3 text-[1.1rem] text-slate-100"><MapPin size={20} aria-hidden="true" /> {profile.location}</p>
          <p className="mt-6 max-w-[560px] text-[clamp(1.05rem,1.4vw,1.3rem)] leading-relaxed text-slate-50">Building <span className="font-medium text-cyan-300">scalable data solutions</span>, transforming data into <em className="font-semibold">intelligent insights.</em></p>
          <p className="mono mt-3 text-[.85rem] uppercase tracking-[.18em] text-slate-300">AWS / PySpark / Data Lake / Cloud Infrastructure</p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button data-ui type="button" onClick={() => scrollToId('oasis')} className="inline-flex items-center gap-3 rounded-full px-8 py-4 text-[1.05rem] font-medium text-white shadow-[0_0_34px_rgba(40,120,255,.55)] transition hover:scale-[1.04]" style={{ background: 'linear-gradient(100deg,#0a58ff,#2f86ff)' }}>Explore Projects <ArrowRight size={20} aria-hidden="true" /></button>
            <button data-ui type="button" onClick={() => scrollToId('contact')} className="inline-flex items-center gap-3 rounded-full border border-white/35 bg-white/[0.04] px-8 py-4 text-[1.05rem] text-white backdrop-blur-md transition hover:scale-[1.04] hover:border-cyan-300"><Mail size={20} aria-hidden="true" /> Contact Me</button>
          </div>
        </div>
        <HeroArt />
      </div>
    </section>
  )
}
