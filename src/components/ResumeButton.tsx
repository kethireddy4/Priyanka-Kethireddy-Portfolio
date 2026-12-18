import { Download } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { resumeFileName, resumeUrl } from '../lib/resume'

/** Downloads the real resume PDF. If none has been added yet it says so honestly instead of linking to nothing. */
export default function ResumeButton({ className = '', onDone }: { className?: string; onDone?: () => void }) {
  const [note, setNote] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  if (resumeUrl) {
    return (
      <a data-ui href={resumeUrl} download={resumeFileName} onClick={onDone} className={className}>
        Download Resume <Download size={15} aria-hidden="true" />
      </a>
    )
  }
  return (
    <span className="relative inline-flex">
      <button data-ui type="button" className={className} onClick={() => { setNote(true); window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setNote(false), 3500) }}>
        Download Resume <Download size={15} aria-hidden="true" />
      </button>
      {note && <span role="status" className="absolute right-0 top-full z-10 mt-2 w-56 rounded-lg border border-white/15 bg-[#06102a]/95 p-3 text-[12px] leading-snug text-slate-200 shadow-xl">Resume PDF has not been added to the site yet.</span>}
    </span>
  )
}
