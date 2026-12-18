import { ArrowUpRight, Award, Check, Copy, GraduationCap, Link2, Mail, MapPin, Phone } from 'lucide-react'
import { useEffect, useState } from 'react'
import { academic, certifications, education, profile } from '../data/content'
import { copyText, gmailHref, mailtoHref } from '../lib/contact'
import { Chip, Eyebrow, Lines, Reveal, spotProps } from './primitives'

const YEAR = new Date().getFullYear()

export function Education() {
  return (
    <section id="education" aria-label="Education and certifications" className="safe relative z-10 mx-auto max-w-[1400px] px-5 py-28 md:px-10 md:py-44">
      <Eyebrow n="08">Education &amp; certifications</Eyebrow>
      <h2 className="title-lg mt-6">
        <Lines lines={[<span key="a">Learning that</span>, <span key="b" className="serif aurora-text">got me here.</span>]} />
      </h2>

      <div className="mt-14 grid gap-5 md:mt-20 lg:grid-cols-[1.15fr_1fr]">
        <div className="space-y-4">
          {education.map((e, i) => (
            <Reveal key={e.school} delay={i * 0.07}>
              <article {...spotProps('rgba(122,168,255,.18)')} className="glass spot group flex items-start gap-5 rounded-3xl p-7 md:p-9">
                <GraduationCap className="mt-1 shrink-0 text-blue-300" size={30} aria-hidden="true" />
                <div className="flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <h3 className="t-card-title text-white">{e.school}</h3>
                    <span className="t-meta text-cyan-200">{e.years}</span>
                  </div>
                  <p className="t-body-sm mt-2">{e.detail}</p>
                  <p className="t-meta mt-3 text-blue-200 uppercase">{e.score}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
        <div>
          <p className="label mb-4">Certifications & training</p>
          <ol className="divide-y divide-white/10 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md">
            {certifications.map((c, i) => (
              <li key={c.title}>
                <Reveal delay={i * 0.08} className="flex gap-5 p-7 md:p-9">
                  <span className="t-meta mt-1.5 text-amber-300">0{i + 1}</span>
                  <div>
                    <h3 className="t-tl-title text-white">{c.title}</h3>
                    <p className="t-tl-text mt-1.5">{c.org}</p>
                    <p className="t-meta mt-2.5 flex items-center gap-2 text-amber-200 uppercase"><Award size={17} aria-hidden="true" /> {c.period}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <Reveal delay={0.1} className="mt-5">
        <article className="glass glass-edge rounded-3xl p-7 md:p-12" style={{ ['--edge' as string]: 'rgba(154,124,255,.8)', ['--edge2' as string]: 'rgba(56,225,255,.5)' }}>
          <Chip color="#9a7cff">Academic project</Chip>
          <h3 className="title-md mt-5 max-w-4xl text-white">{academic.title}</h3>
          <p className="lead mt-5">{academic.description}</p>
          <ul className="t-body-sm mt-8 grid gap-x-10 gap-y-3.5 sm:grid-cols-2">
            {academic.activities.map((a) => (
              <li key={a} className="flex gap-3"><span className="mt-[13px] h-1.5 w-1.5 shrink-0 rounded-full bg-violet-300" aria-hidden="true" />{a}</li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-2">
            {academic.tech.map((t) => (<Chip key={t} color="#9a7cff">{t}</Chip>))}
          </div>
        </article>
      </Reveal>
    </section>
  )
}

export function Contact() {
  const [copied, setCopied] = useState<'idle' | 'ok' | 'fail'>('idle')
  useEffect(() => {
    if (copied === 'idle') return
    const t = window.setTimeout(() => setCopied('idle'), 3500)
    return () => window.clearTimeout(t)
  }, [copied])
  const copy = async () => setCopied((await copyText(profile.email)) ? 'ok' : 'fail')
  const pill = 'inline-flex items-center gap-1.5 rounded-full border border-white/15 px-5 py-2.5 t-btn text-white transition hover:border-cyan-300/60 hover:bg-white/5 hover:text-cyan-100'
  const cards = [
    profile.email && { icon: Mail, label: 'Email', value: profile.email, href: mailtoHref(profile.email), cta: 'Send an email', c: '#38e1ff' },
    profile.phone && { icon: Phone, label: 'Phone', value: profile.phone, href: `tel:${profile.phone.replace(/\s+/g, '')}`, cta: 'Call', c: '#7aa8ff' },
    { icon: Link2, label: 'LinkedIn', value: 'priyanka-kethireddy', href: profile.linkedin, cta: 'View profile', c: '#9a7cff' },
    { icon: MapPin, label: 'Location', value: profile.location, href: undefined, cta: '', c: '#34e0b0' },
  ].filter(Boolean) as { icon: typeof Mail; label: string; value: string; href?: string; cta: string; c: string }[]
  return (
    <section id="contact" aria-label="Contact" className="safe relative z-10 flex min-h-svh flex-col justify-between px-5 pt-28 md:px-10 md:pt-36">
      <div className="mx-auto w-full max-w-[1400px]">
        <Eyebrow n="09">Contact</Eyebrow>
        <h2 className="display-xl mt-6 !text-[clamp(3rem,6.6vw,6rem)] !leading-[1]">
          <Lines lines={[<span key="a" className="silver-text">Let's build</span>, <span key="b" className="aurora-text">something with <span className="serif">data.</span></span>]} />
        </h2>
        <Reveal delay={0.15} className="mt-8">
          <p className="lead">{profile.name} — {profile.title} at {profile.company}, based in {profile.location}.</p>
        </Reveal>
        <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c, i) => (
            <Reveal key={c.label} delay={i * 0.08} className="min-w-0">
              <article {...spotProps(`${c.c}26`)} className="glass spot group flex h-full flex-col justify-between rounded-3xl p-7">
                <div>
                  <c.icon size={30} style={{ color: c.c }} aria-hidden="true" />
                  <p className="label mt-5">{c.label}</p>
                  <p className="t-card-title mt-2 [overflow-wrap:anywhere] !text-[clamp(1.2rem,1.55vw,1.5rem)] text-white">{c.value}</p>
                </div>
                {c.href && (
                  <div className="mt-6 flex flex-wrap items-center gap-2 self-start">
                    <a href={c.href} target={c.href.startsWith('http') ? '_blank' : undefined} rel={c.href.startsWith('http') ? 'noopener noreferrer' : undefined} className={pill}>
                      {c.cta} <ArrowUpRight size={15} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                    </a>
                    {c.label === 'Email' && (
                      <>
                        <button type="button" onClick={copy} className={pill}>
                          {copied === 'ok' ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />} {copied === 'ok' ? 'Copied' : 'Copy email address'}
                        </button>
                        <a href={gmailHref(profile.email)} target="_blank" rel="noopener noreferrer" className={pill}>Open in Gmail <ArrowUpRight size={15} aria-hidden="true" /></a>
                      </>
                    )}
                  </div>
                )}
                {c.label === 'Email' && (
                  <p role="status" aria-live="polite" className="mt-3 min-h-[1.25rem] text-[13px] text-cyan-200">
                    {copied === 'ok' ? 'Email address copied to clipboard.' : copied === 'fail' ? 'Your browser blocked copying. Please select the address above and copy it manually.' : ''}
                  </p>
                )}
              </article>
            </Reveal>
          ))}
        </div>
      </div>
      <footer className="mx-auto mt-24 flex w-full max-w-[1400px] flex-wrap items-center justify-between gap-3 border-t border-white/10 py-7 text-[15px] text-slate-300">
        <p>© {YEAR} {profile.name}</p>
        <p className="t-meta uppercase">{profile.title} · {profile.location}</p>
      </footer>
    </section>
  )
}
