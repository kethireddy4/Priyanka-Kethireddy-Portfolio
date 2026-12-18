import { create } from 'zustand'
import { hasWebGL, shouldPlayIntro } from './env'

export type Group = 'oasis' | 'veda' | 'flow' | 'eco'
type Sel = Record<Group, string | null>

type State = {
  section: string
  ready: boolean
  webgl: boolean
  intro: 'playing' | 'done'
  reveal: boolean
  introKey: number
  setReveal: (v: boolean) => void
  endIntro: () => void
  replayIntro: () => void
  hover: Sel
  focus: Sel
  setSection: (s: string) => void
  setReady: (v: boolean) => void
  setWebgl: (v: boolean) => void
  setHover: (g: Group, id: string | null) => void
  setFocus: (g: Group, id: string | null) => void
}

export const useStore = create<State>((set) => ({
  section: 'top',
  // Capability is detected synchronously (before the first render) so <Canvas/> is never mounted on a browser without WebGL 2.
  webgl: hasWebGL(),
  ready: !hasWebGL(),
  intro: shouldPlayIntro() ? 'playing' : 'done',
  reveal: !shouldPlayIntro(),
  introKey: 0,
  setReveal: (reveal) => set({ reveal }),
  endIntro: () => {
    try { sessionStorage.setItem('intro-seen', '1') } catch { /* ignore */ }
    set({ intro: 'done', reveal: true })
  },
  replayIntro: () => set((s) => ({ intro: 'playing', reveal: false, introKey: s.introKey + 1 })),
  hover: { oasis: null, veda: null, flow: null, eco: null },
  focus: { oasis: null, veda: null, flow: null, eco: null },
  setSection: (section) => set({ section }),
  setReady: (ready) => set({ ready }),
  setWebgl: (webgl) => set({ webgl }),
  setHover: (g, id) => set((s) => (s.hover[g] === id ? s : { hover: { ...s.hover, [g]: id } })),
  setFocus: (g, id) => set((s) => (s.focus[g] === id ? s : { focus: { ...s.focus, [g]: id } })),
}))
