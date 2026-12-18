import { useRef, useState } from "react"

type Props = {
  accept: string
  title: string
  hint: string
  onFile: (file: File) => void
}

// Scanner-style drag-and-drop + click/tap picker. Image aur Video dono tools yahi use karte hain.
export default function Dropzone({ accept, title, hint, onFile }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const corner = "absolute h-4 w-4 border-gold-500/70 transition-colors group-hover:border-gold-300"

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          inputRef.current?.click()
        }
      }}
      onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragging(false)
        const file = e.dataTransfer.files[0]
        if (file) onFile(file)
      }}
      className={`group relative cursor-pointer overflow-hidden rounded-3xl border border-dashed p-8 text-center transition duration-300 sm:p-14 ${
        dragging
          ? "border-gold-400 bg-gold-500/10 shadow-[0_0_70px_-12px_rgba(230,207,58,0.55)]"
          : "border-white/15 bg-white/[0.02] hover:border-gold-500/60 hover:bg-gold-500/[0.04]"
      }`}
    >
      <span className={`${corner} left-4 top-4 rounded-tl-lg border-l-2 border-t-2`} />
      <span className={`${corner} right-4 top-4 rounded-tr-lg border-r-2 border-t-2`} />
      <span className={`${corner} bottom-4 left-4 rounded-bl-lg border-b-2 border-l-2`} />
      <span className={`${corner} bottom-4 right-4 rounded-br-lg border-b-2 border-r-2`} />

      <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl border border-gold-500/30 bg-gold-500/10 text-gold-400 transition duration-300 group-hover:scale-105 group-hover:shadow-[0_0_30px_-4px_rgba(230,207,58,0.6)]">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 16V4M7 9l5-5 5 5M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
        </svg>
      </div>
      <p className="font-display text-sm tracking-wide sm:text-base">{dragging ? "Release to scan" : title}</p>
      <p className="mt-3 font-mono text-xs text-mist-400">{hint}</p>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ""
          if (file) onFile(file)
        }}
      />
    </div>
  )
}
