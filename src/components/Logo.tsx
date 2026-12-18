// Scan-reticle + diamond. Gemini ka sparkle (Google ka logo) jaan-boojh ke use nahi kiya.
export default function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="logo-g" x1="4" y1="3" x2="28" y2="29" gradientUnits="userSpaceOnUse">
          <stop stopColor="#f6ee9b" />
          <stop offset="1" stopColor="#a8920f" />
        </linearGradient>
      </defs>
      <path
        d="M4 11V6a2 2 0 0 1 2-2h5M21 4h5a2 2 0 0 1 2 2v5M28 21v5a2 2 0 0 1-2 2h-5M11 28H6a2 2 0 0 1-2-2v-5"
        stroke="url(#logo-g)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path d="M16 9l7 7-7 7-7-7z" fill="url(#logo-g)" />
    </svg>
  )
}
