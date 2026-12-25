// Xwerse "X" mark: safed X, kinaaron pe sunehri glow (channel logo se inspired)
export default function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      style={{ filter: "drop-shadow(0 0 5px rgba(230,207,58,0.65))" }}
    >
      <defs>
        <linearGradient id="x-g" x1="5" y1="4" x2="27" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffffff" />
          <stop offset="0.6" stopColor="#f6f3d6" />
          <stop offset="1" stopColor="#e6cf3a" />
        </linearGradient>
      </defs>
      <path
        d="M5 5h6.2l4.8 7.2L20.8 5H27l-7.9 11L27 27h-6.2L16 19.8 11.2 27H5l7.9-11z"
        fill="url(#x-g)"
        stroke="#e6cf3a"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
    </svg>
  )
}
