import * as THREE from 'three'
import type { SectionId } from '../lib/world'

export type Palette = { a: string; b: string; c: string; fog: string; l1: string; l2: string }
/** Lift a hex colour's brightness so the nebula reads clearly (the sky was too subdued). */
const lift = (hex: string, k: number) => `#${new THREE.Color(hex).multiplyScalar(k).getHexString()}`
const P = (a: string, b: string, c: string, fog: string, l1: string, l2: string): Palette => ({ a: lift(a, 1.55), b: lift(b, 1.5), c: lift(c, 1.45), fog, l1, l2 })

export const palettes: Record<SectionId, Palette> = {
  top: P('#2a1a6e', '#0a2a66', '#0b6a8f', '#04061a', '#38e1ff', '#8b5cf6'),
  about: P('#0c2a63', '#0a3a7a', '#0a5f86', '#030818', '#4aa8ff', '#38e1ff'),
  experience: P('#1b2370', '#0a2a66', '#1f6aa8', '#030818', '#5a8cff', '#9a7cff'),
  skills: P('#16306e', '#1a2a7a', '#0a6a82', '#030818', '#38e1ff', '#5a8cff'),
  ecosystem: P('#251a66', '#0a2f6b', '#0b6a7a', '#040618', '#7aa8ff', '#b07cff'),
  oasis: P('#3a1a08', '#0b1a33', '#4a2a0a', '#060509', '#ffb06a', '#7aa8ff'),
  veda: P('#082a4a', '#0a2a66', '#0a5a8a', '#030a18', '#38d6ff', '#7a6cff'),
  flow: P('#122a6a', '#0a2a5a', '#0b5a7a', '#030818', '#34e0c0', '#6a8cff'),
  education: P('#1a2a66', '#0a2a5a', '#2a3a7a', '#030818', '#7aa8ff', '#38e1ff'),
  contact: P('#2a1a6e', '#0a2a66', '#0b6a8f', '#04061a', '#38e1ff', '#b07cff'),
}

export const colorOf = (hex: string) => new THREE.Color(hex)
