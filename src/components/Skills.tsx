import { motion } from 'framer-motion'
import { useRef, useState } from 'react'
import {
  Activity, Bell, Boxes, Braces, Code2, Container, Cpu, Database, FileCode2, GitBranch, GitFork, Globe, HardDrive, Layers, ListOrdered,
  Network, Palette, Radio, Search, Server, Sheet, Sparkles, Table2, Workflow, Waypoints, Zap, type LucideIcon,
} from 'lucide-react'
import { skillGroups } from '../data/content'
import { Eyebrow, Lines, Reveal } from './primitives'

const icons: Record<string, LucideIcon> = {
  'AWS ECS': Boxes, 'AWS ECR': Layers, 'AWS Fargate': Server, 'AWS Lambda': Zap, Docker: Container,
  'Amazon S3': HardDrive, 'Amazon RDS': Database, 'Amazon DynamoDB': Table2, 'SAP HANA': Database,
  'AWS Glue Visual ETL': Workflow, 'Amazon Athena': Search, 'AWS Glue Crawlers': Waypoints, PySpark: Sparkles,
  'AWS Step Functions': Workflow, 'Amazon EventBridge': Radio, 'Amazon SNS': Bell, 'Amazon SQS': ListOrdered,
  'Amazon VPC': Network, 'Amazon CloudWatch': Activity, 'Amazon Bedrock': Cpu,
  Python: Code2, JavaScript: Braces, SQL: Database, 'PL/SQL': FileCode2,
  'Microsoft Excel': Sheet, Git: GitBranch, GitHub: GitFork, 'Route 53': Globe, CloudFront: Globe, 'Application Load Balancer': Network, VPC: Network, WAF: Layers, 'Certificate Manager': FileCode2, 'ECS Fargate': Server, CloudWatch: Activity, CloudTrail: Search, 
  HTML: Globe, CSS: Palette, Bootstrap: Layers,
}

function Tile({ name, accent, Icon }: { name: string; accent: string; Icon: LucideIcon }) {
  const ref = useRef<HTMLDivElement>(null)
  const move = (e: React.PointerEvent) => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    el.style.transform = `perspective(600px) rotateX(${(0.5 - (e.clientY - r.top) / r.height) * 14}deg) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 16}deg) translateZ(6px)`
  }
  return (
    <motion.div layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.35 }}>
      <div ref={ref} onPointerMove={move} onPointerLeave={() => { if (ref.current) ref.current.style.transform = '' }}
        className="flex items-center gap-3 rounded-2xl border bg-[rgba(8,13,36,.9)] px-5 py-3.5 backdrop-blur-md transition-[transform,border-color,box-shadow] duration-200 hover:shadow-[0_0_30px_var(--a)]"
        style={{ borderColor: `${accent}55`, ['--a' as string]: `${accent}55` }}>
        <Icon size={20} style={{ color: accent }} aria-hidden="true" />
        <span className="font-display text-[1.05rem] font-medium text-white">{name}</span>
      </div>
    </motion.div>
  )
}

export default function Skills() {
  const [cat, setCat] = useState('All')
  const [q, setQ] = useState('')
  const total = new Set(skillGroups.flatMap((g) => g.items)).size
  const rows = skillGroups
    .filter((g) => cat === 'All' || g.name === cat)
    .map((g) => ({ ...g, items: g.items.filter((i) => i.toLowerCase().includes(q.trim().toLowerCase())) }))
    .filter((g) => g.items.length)
  const chip = (on: boolean) => `rounded-full border px-4 py-2 text-[.95rem] transition ${on ? 'border-cyan-300 bg-gradient-to-r from-cyan-300 to-violet-400 text-[#050816]' : 'border-white/20 bg-white/[0.04] text-slate-200 hover:border-cyan-300/60'}`
  return (
    <section id="skills" aria-label="Skills" className="relative z-10 mx-auto w-full max-w-[1500px] px-[clamp(1.25rem,5vw,6rem)] py-28">
      <Eyebrow n="03">Technology explorer</Eyebrow>
      <h2 className="title-lg mt-5"><Lines lines={['Every tool,', 'one connected system.']} /></h2>
      <Reveal><p className="lead mt-5">{total} unique technologies across {skillGroups.length} groups. Search, or pick a group.</p></Reveal>
      <div className="mt-8 flex flex-wrap items-center gap-3" data-ui>
        <label className="sr-only" htmlFor="skill-q">Search technologies</label>
        <input id="skill-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search, e.g. Glue" className="w-full max-w-xs rounded-full border border-white/25 bg-[#050816]/70 px-5 py-2.5 text-white outline-none placeholder:text-slate-500 focus:border-cyan-300 focus:shadow-[0_0_24px_rgba(0,229,255,.3)]" />
        {['All', ...skillGroups.map((g) => g.name)].map((n) => (<button key={n} type="button" aria-pressed={cat === n} onClick={() => setCat(n)} className={chip(cat === n)}>{n}</button>))}
      </div>
      <div className="mt-12 space-y-10" aria-live="polite">
        {rows.length === 0 && <p className="text-slate-300">No technology matches that search.</p>}
        {rows.map((g) => (
          <div key={g.name} className="grid gap-5 border-t border-white/10 pt-6 lg:grid-cols-[260px_1fr]">
            <div>
              <p className="font-display text-[1.15rem] font-bold tracking-tight" style={{ color: `color-mix(in srgb, ${g.accent} 45%, #ffffff)` }}>{g.name}</p>
              <p className="mt-1 text-slate-200">{g.blurb}</p>
            </div>
            <motion.div layout className="flex flex-wrap gap-3">
              {g.items.map((it) => (<Tile key={it} name={it} accent={g.accent} Icon={icons[it] ?? Code2} />))}
            </motion.div>
          </div>
        ))}
      </div>
    </section>
  )
}
