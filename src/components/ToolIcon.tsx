// Tool cards ke icons. Naya tool jodte waqt yahan ek case add karo.
export default function ToolIcon({ name }: { name: string }) {
  let shape
  switch (name) {
    case "scan":
      shape = (
        <>
          <path d="M4 9V6a2 2 0 0 1 2-2h3M15 4h3a2 2 0 0 1 2 2v3M20 15v3a2 2 0 0 1-2 2h-3M9 20H6a2 2 0 0 1-2-2v-3" />
          <path d="M12 8l4 4-4 4-4-4z" />
        </>
      )
      break
    default:
      shape = (
        <>
          <rect x="4" y="4" width="16" height="16" rx="4" />
          <path d="M9 12h6M12 9v6" />
        </>
      )
  }
  return (
    <span className="grid h-11 w-11 place-items-center rounded-xl border border-gold-500/30 bg-gold-500/10 text-gold-400">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {shape}
      </svg>
    </span>
  )
}
