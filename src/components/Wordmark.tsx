// "Xwerse": bada glowing X + chhota olive "werse", jaisa channel logo me hai
export default function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-baseline font-display leading-none ${className}`}>
      <span
        className="text-[1.3em] text-white"
        style={{ textShadow: "0 0 14px rgba(230,207,58,0.8), 0 0 2px rgba(255,255,255,0.9)" }}
      >
        X
      </span>
      <span className="text-olive-300" style={{ textShadow: "0 0 12px rgba(163,160,90,0.35)" }}>
        werse
      </span>
    </span>
  )
}
