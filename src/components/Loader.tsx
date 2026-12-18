import { AnimatePresence, motion } from 'framer-motion'
import { useStore } from '../lib/store'

export default function Loader() {
  const ready = useStore((s) => s.ready)
  const intro = useStore((s) => s.intro)
  return (
    <AnimatePresence>
      {!ready && intro === 'done' && (
        <motion.div key="loader" exit={{ opacity: 0 }} transition={{ duration: 0.9, ease: 'easeInOut' }} className="pointer-events-none fixed inset-0 z-[90] grid place-items-center bg-[#02030a]" aria-hidden="true">
          <div className="text-center">
            <p className="font-display text-xl font-medium tracking-tight text-white/90">
              Priyanka <span className="aurora-text">Kethireddy</span>
            </p>
            <div className="mx-auto mt-6 h-px w-48 overflow-hidden bg-white/10">
              <motion.div className="h-full w-1/2 bg-gradient-to-r from-transparent via-cyan-300 to-transparent" animate={{ x: ['-100%', '200%'] }} transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }} />
            </div>
            <p className="label mt-4">Entering the data universe</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
