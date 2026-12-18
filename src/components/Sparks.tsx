import type { CSSProperties } from "react"

// Logo ke sparks jaisi halki upar uthti chingariyan. Pure CSS, JS animation nahi.
const SPARKS = [
  { x: "6%", s: 4, d: 9, t: 0 }, { x: "14%", s: 3, d: 7, t: 2 }, { x: "22%", s: 5, d: 11, t: 4 },
  { x: "31%", s: 3, d: 8, t: 1 }, { x: "40%", s: 4, d: 10, t: 5 }, { x: "49%", s: 3, d: 7, t: 3 },
  { x: "57%", s: 5, d: 12, t: 0.5 }, { x: "65%", s: 3, d: 8, t: 6 }, { x: "73%", s: 4, d: 9, t: 2.5 },
  { x: "81%", s: 3, d: 7, t: 4.5 }, { x: "88%", s: 5, d: 11, t: 1.5 }, { x: "94%", s: 4, d: 10, t: 3.5 },
]

export default function Sparks() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[26rem] overflow-hidden">
      {SPARKS.map((p, i) => (
        <span
          key={i}
          className="spark"
          style={{ "--x": p.x, "--s": `${p.s}px`, "--d": `${p.d}s`, "--t": `${p.t}s` } as CSSProperties}
        />
      ))}
    </div>
  )
}
