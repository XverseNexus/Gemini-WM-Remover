import { useEffect } from "react"
import { getRoute, type Route } from "./lib/route"
import Logo from "./components/Logo"
import HomePage from "./pages/HomePage"
import ImagePage from "./pages/ImagePage"
import VideoPage from "./pages/VideoPage"

const NAV: { route: Route; href: string; label: string }[] = [
  { route: "image", href: "/image", label: "Image" },
  { route: "video", href: "/video", label: "Video" },
]

export default function App() {
  const route = getRoute()

  // Cards ke upar cursor ke saath chalti gold glow
  useEffect(() => {
    function onMove(e: PointerEvent) {
      const el = (e.target as HTMLElement | null)?.closest?.(".spotlight") as HTMLElement | null
      if (!el) return
      const r = el.getBoundingClientRect()
      el.style.setProperty("--mx", `${e.clientX - r.left}px`)
      el.style.setProperty("--my", `${e.clientY - r.top}px`)
    }
    document.addEventListener("pointermove", onMove, { passive: true })
    return () => document.removeEventListener("pointermove", onMove)
  }, [])

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink-950/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <a href="/" className="flex items-center gap-3">
            <Logo />
            <span className="font-display text-[0.7rem] tracking-[0.2em] sm:text-xs">
              GEMINI <span className="text-gold-400">WM</span> REMOVER
            </span>
          </a>
          <div className="flex items-center gap-3">
            <span className="chip hidden md:inline-flex">
              <span className="chip-dot" />
              AI ready
            </span>
            <nav className="flex items-center gap-1.5 text-sm">
              {NAV.map((item) => {
                const active = route === item.route
                return (
                  <a
                    key={item.route}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`rounded-lg border px-3 py-1.5 font-medium transition ${
                      active
                        ? "border-gold-500/40 bg-gold-500/15 text-gold-200"
                        : "border-transparent text-mist-300 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    {item.label}
                  </a>
                )
              })}
            </nav>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:py-14">
        {route === "image" ? <ImagePage /> : route === "video" ? <VideoPage /> : <HomePage />}
      </main>

      <footer className="mx-auto max-w-5xl space-y-4 border-t border-white/10 px-4 pb-12 pt-8 text-center text-xs text-mist-500">
        <p>
          Removes only the visible Gemini watermark. Invisible SynthID is not removed. Use only on
          content you created or have the right to edit.
        </p>
        <p className="font-mono uppercase tracking-[0.12em]">
          <a href="/image" className="hover:text-gold-300">Image</a>
          {" / "}
          <a href="/video" className="hover:text-gold-300">Video</a>
          {" / "}
          <a href="/privacy.html" className="hover:text-gold-300">Privacy</a>
          {" / "}
          <a href="/terms.html" className="hover:text-gold-300">Terms</a>
          {" / "}
          <a href="/credits.html" className="hover:text-gold-300">Credits</a>
        </p>
        <p>
          Independent tool, not affiliated with or endorsed by Google. Gemini and Veo are
          trademarks of Google LLC.
        </p>
      </footer>
    </div>
  )
}
