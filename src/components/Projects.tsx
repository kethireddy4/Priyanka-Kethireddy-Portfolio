import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, RotateCcw } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { flowStages, oasisStages, vedaServices, vedaSteps } from '../data/content'
import { scrollToId } from '../lib/scroll'
import { useStore, type Group } from '../lib/store'
import { Chip, Eyebrow, Track } from './primitives'

/** Glass information panel bound to the 3D selection of a group. */
function Panel({ group, title, tint, hint, children }: { group: Group; title: string | null; tint: string; hint: string; children?: ReactNode }) {
  const focus = useStore((s) => s.focus[group])
  const setFocus = useStore((s) => s.setFocus)
  return (
    <div data-ui className="glass glass-edge pointer-events-auto w-full max-w-[540px] rounded-3xl p-6 md:p-8" style={{ ['--edge' as string]: `${tint}cc`, ['--edge2' as string]: `${tint}44` }} aria-live="polite">
      <AnimatePresence mode="wait">
        <motion.div key={title ?? 'none'} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
          {title ? (
            <>
              <div className="flex items-start justify-between gap-3">
                <p className="t-meta uppercase" style={{ color: tint, letterSpacing: '0.14em' }}>{title}</p>
                {focus && (
                  <button onClick={() => setFocus(group, null)} aria-label="Reset camera" className="-mr-1 -mt-1 grid h-8 w-8 place-items-center rounded-full border border-white/15 text-slate-300 transition hover:border-cyan-300/60 hover:text-cyan-200">
                    <RotateCcw size={14} />
                  </button>
                )}
              </div>
              {children}
            </>
          ) : (
            <p className="t-body-sm !text-slate-300">{hint}</p>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function useSel(group: Group) {
  const focus = useStore((s) => s.focus[group])
  const hover = useStore((s) => s.hover[group])
  const setFocus = useStore((s) => s.setFocus)
  const setHover = useStore((s) => s.setHover)
  return { active: hover ?? focus, focus, toggle: (id: string) => setFocus(group, focus === id ? null : id), hover: (id: string | null) => setHover(group, id) }
}

/* ───────────── Ecosystem ───────────── */
export function Ecosystem() {
  const items = [
    { id: 'top', n: 'Environment 01', t: 'Data Universe', c: '#7a8cff' },
    { id: 'oasis', n: 'Environment 02', t: 'OASIS DATALAKE', c: '#ffb25a' },
    { id: 'veda', n: 'Environment 03', t: 'VEDA', c: '#38d6ff' },
  ]
  return (
    <Track id="ecosystem" vh={150} label="Ecosystem">
      <div className="mx-auto w-full max-w-[1400px]">
        <Eyebrow n="04">Ecosystem</Eyebrow>
        <h2 className="title-lg mt-6 max-w-3xl">
          <span className="silver-text">Three environments,</span> <span className="serif aurora-text">one universe.</span>
        </h2>
        <p className="lead mt-5">Select an environment to travel there.</p>
      </div>
      <div className="mx-auto grid w-full max-w-[1400px] grid-cols-1 gap-3 sm:grid-cols-3">
        {items.map((it) => (
          <button key={it.id} data-ui onClick={() => scrollToId(it.id)} className="glass pointer-events-auto group flex items-center justify-between rounded-2xl px-6 py-5 text-left transition hover:border-white/30">
            <span>
              <span className="label block">{it.n}</span>
              <span className="t-card-title mt-1 block" style={{ color: it.c }}>{it.t}</span>
            </span>
            <ArrowRight size={18} className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-white" />
          </button>
        ))}
      </div>
    </Track>
  )
}

/* ───────────── OASIS ───────────── */
export function Oasis() {
  const sel = useSel('oasis')
  const cur = oasisStages.find((s) => s.id === sel.active)
  return (
    <Track id="oasis" vh={340} label="Project: OASIS DATALAKE">
      <div className="mx-auto w-full max-w-[1400px]">
        <Eyebrow n="05">Project 01 · Data lake</Eyebrow>
        <h2 className="display-xl mt-5 !text-[clamp(2.8rem,6.6vw,6.2rem)] !leading-[1]">
          <span className="gold-text">OASIS</span> <span className="silver-text">DATALAKE</span>
        </h2>
        <div className="mt-5 flex flex-wrap gap-2.5">
          <Chip color="#8fb4ff">Data Engineering / Data Lake</Chip>
          <Chip color="#ffc94a" glow>My role: LIMS data source handover</Chip>
          <Chip color="#ff9a3c">Medallion Architecture</Chip>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-[1400px] flex-col-reverse items-start justify-between gap-5 md:flex-row md:items-end">
        <div className="w-full md:w-auto">
          <p className="label mb-3 hidden md:block">LIMS SOURCE → BRONZE → SILVER → GOLD</p>
          <div role="group" aria-label="Pipeline stages" className="hide-scroll pointer-events-auto flex gap-2 overflow-x-auto pb-1" data-ui>
            {oasisStages.map((s, i) => (
              <button key={s.id} onClick={() => sel.toggle(s.id)} onMouseEnter={() => sel.hover(s.id)} onMouseLeave={() => sel.hover(null)} aria-pressed={sel.focus === s.id}
                className="glass mono flex shrink-0 items-center gap-2 rounded-full px-5 py-3 text-[clamp(.8125rem,.95vw,.9375rem)] tracking-[0.1em] uppercase transition hover:scale-[1.04]"
                style={{ color: sel.active === s.id ? '#050810' : s.color, background: sel.active === s.id ? s.color : undefined, borderColor: `${s.color}77` }}>
                <span className="opacity-60">0{i + 1}</span>{s.label}
              </button>
            ))}
          </div>
        </div>
        <Panel group="oasis" title={cur?.label ?? null} tint={cur?.color ?? '#ffc94a'} hint="Scroll to travel through the pipeline. Hover or click a stage to inspect it.">
          {cur && <p className="t-body mt-3">{cur.text}</p>}
        </Panel>
      </div>
    </Track>
  )
}

/* ───────────── VEDA ───────────── */
const GROUPS = ['Networking', 'Security', 'Compute', 'Storage', 'Monitoring']
export function Veda() {
  const sel = useSel('veda')
  const cur = vedaServices.find((s) => s.id === sel.active)
  const [step, setStep] = useState(0)
  return (
    <Track id="veda" vh={340} label="Project: VEDA">
      <div className="mx-auto w-full max-w-[1400px]">
        <Eyebrow n="06">Project 02 · AI document workflow</Eyebrow>
        <h2 className="display-xl mt-5 !text-[clamp(2.4rem,min(6.2vw,10vh),6rem)] !leading-[1]">
          <span className="aurora-text">VEDA</span>
        </h2>
        <p className="t-meta mt-3 text-slate-200 uppercase" style={{ letterSpacing: '0.12em' }}>AI-assisted document generation and deployment, based on GAMP5 validation rules</p>
        <div className="pointer-events-auto mt-4 max-w-[820px]" data-ui>
          <ol className="flex flex-wrap gap-2" aria-label="VEDA workflow stages">
            {vedaSteps.map((v, i) => (
              <li key={v.n}>
                <button onClick={() => setStep(i)} aria-pressed={step === i}
                  className="rounded-full border px-3.5 py-1.5 text-[clamp(.85rem,.95vw,.95rem)] backdrop-blur-md transition hover:scale-105"
                  style={{ borderColor: step === i ? '#00e5ff' : 'rgba(148,163,184,.3)', background: step === i ? 'linear-gradient(100deg,#00e5ff,#7955ff)' : 'rgba(5,8,22,.6)', color: step === i ? '#050816' : '#dbe6ff' }}>
                  <span className="mono mr-2 opacity-70">{v.n}</span>{v.title}
                </button>
              </li>
            ))}
          </ol>
          <p className="t-body mt-3 rounded-2xl border border-white/10 bg-[rgba(5,8,22,.6)] px-5 py-3 text-[.95rem] backdrop-blur-md" aria-live="polite"><span className="aurora-text font-display mr-2 font-semibold">{vedaSteps[step].title}.</span>{vedaSteps[step].text}</p>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-[1400px] flex-col-reverse items-start justify-between gap-5 md:flex-row md:items-end">
        <div className="w-full md:max-w-[820px]" data-ui>
          <div className="hide-scroll pointer-events-auto grid max-h-[30svh] grid-cols-1 gap-x-6 overflow-y-auto sm:grid-cols-2 md:max-h-none">
            {GROUPS.map((g) => (
              <div key={g} className="mb-2 flex flex-wrap items-center gap-1.5">
                <span className="label mb-0.5 block w-full">{g}</span>
                {vedaServices.filter((s) => s.group === g).map((s) => (
                  <button key={s.id} onClick={() => sel.toggle(s.id)} onMouseEnter={() => sel.hover(s.id)} onMouseLeave={() => sel.hover(null)} aria-pressed={sel.focus === s.id}
                    className="rounded-full border px-3 py-1 text-[clamp(.85rem,.95vw,.95rem)] backdrop-blur-md transition hover:scale-105"
                    style={{ borderColor: `${s.color}66`, color: sel.active === s.id ? '#04101f' : '#dbe6ff', background: sel.active === s.id ? s.color : 'rgba(4,8,20,.55)' }}>
                    {s.name}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
        <Panel group="veda" title={cur ? `${cur.group} · ${cur.name}` : null} tint={cur?.color ?? '#38e1ff'} hint="Scroll to orbit the operations center. Hover a service for its name, click to focus the camera.">
          {cur && <p className="t-body mt-3">{cur.text}</p>}
        </Panel>
      </div>
    </Track>
  )
}

/* ───────────── Data Flow Journey ───────────── */
export function Flow() {
  const sel = useSel('flow')
  const cur = flowStages.find((s) => s.id === sel.active)
  return (
    <Track id="flow" vh={280} label="Data Flow Journey">
      <div className="mx-auto w-full max-w-[1400px]">
        <Eyebrow n="07">Data Flow Journey</Eyebrow>
        <h2 className="title-lg mt-6 max-w-3xl">
          <span className="silver-text">From source</span> <span className="serif aurora-text">to insight.</span>
        </h2>
      </div>
      <div className="mx-auto flex w-full max-w-[1400px] flex-col-reverse items-start justify-between gap-5 md:flex-row md:items-end">
        <ol data-ui className="hide-scroll pointer-events-auto flex w-full gap-2 overflow-x-auto pb-1 md:w-auto" aria-label="Stages">
          {flowStages.map((s) => (
            <li key={s.id} className="shrink-0">
              <button onClick={() => sel.toggle(s.id)} onMouseEnter={() => sel.hover(s.id)} onMouseLeave={() => sel.hover(null)} aria-pressed={sel.focus === s.id}
                className="glass flex items-center gap-3 rounded-full px-5 py-3 text-[clamp(.9375rem,1.05vw,1.0625rem)] transition hover:scale-[1.03]"
                style={{ borderColor: `${s.color}77`, color: sel.active === s.id ? '#050810' : '#e4ecff', background: sel.active === s.id ? s.color : undefined }}>
                <span className="t-meta opacity-70">{s.n}</span>{s.label}
              </button>
            </li>
          ))}
        </ol>
        <Panel group="flow" title={cur?.label ?? null} tint={cur?.color ?? '#38e1ff'} hint="Scroll to follow a packet through the journey. Hover or click a stage.">
          {cur && <p className="t-body mt-3">{cur.text}</p>}
        </Panel>
      </div>
    </Track>
  )
}
