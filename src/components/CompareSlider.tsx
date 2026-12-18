import { useRef, useState } from "react"

type Props = { before: string; after: string }

// Drag karke Original aur Cleaned compare karo. Keyboard ke liye hidden range input bhi hai.
export default function CompareSlider({ before, after }: Props) {
  const boxRef = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const [pos, setPos] = useState(50)

  function update(clientX: number) {
    const el = boxRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    if (r.width <= 0) return
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)))
  }

  return (
    <div
      ref={boxRef}
      className="relative touch-none select-none overflow-hidden rounded-2xl border border-white/10 bg-ink-900"
      onPointerDown={(e) => {
        dragging.current = true
        try {
          e.currentTarget.setPointerCapture(e.pointerId)
        } catch {
          // Pointer capture na mile to bhi drag chalna chahiye
        }
        update(e.clientX)
      }}
      onPointerMove={(e) => {
        if (dragging.current) update(e.clientX)
      }}
      onPointerUp={() => {
        dragging.current = false
      }}
      onPointerCancel={() => {
        dragging.current = false
      }}
    >
      <img src={after} alt="Cleaned image" draggable={false} className="block h-auto w-full" />
      <img
        src={before}
        alt="Original image"
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
      />

      <span className="chip pointer-events-none absolute left-3 top-3">Original</span>
      <span className="chip pointer-events-none absolute right-3 top-3">Cleaned</span>

      <div
        className="pointer-events-none absolute inset-y-0 w-px bg-gold-300 shadow-[0_0_18px_2px_rgba(230,207,58,0.7)]"
        style={{ left: `${pos}%` }}
      >
        <div className="absolute left-1/2 top-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-gold-300 bg-ink-950/90 text-gold-300 shadow-[0_0_24px_rgba(230,207,58,0.55)]">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 7l-5 5 5 5M15 7l5 5-5 5" />
          </svg>
        </div>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        value={Math.round(pos)}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label="Compare original and cleaned image"
        className="sr-only"
      />
    </div>
  )
}
