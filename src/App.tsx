import { useEffect, type ComponentType } from "react"
import Logo from "./components/Logo"
import Wordmark from "./components/Wordmark"
import HomePage from "./pages/HomePage"
import GeminiOverviewPage from "./pages/GeminiOverviewPage"
import ImagePage from "./pages/ImagePage"
import VideoPage from "./pages/VideoPage"
import NotFoundPage from "./pages/NotFoundPage"
import { getPage } from "./lib/site"

// Naya tool jodte waqt yahan uska page component register karo.
// Key wahi hona chahiye jo src/data/site.json ke "pages" me "component" me likha hai.
const COMPONENTS: Record<string, ComponentType> = {
  home: HomePage,
  "gwr-overview": GeminiOverviewPage,
  "gwr-image": ImagePage,
  "gwr-video": VideoPage,
}

export default function App() {
  const page = getPage()
  const Page = (page && COMPONENTS[page.component]) || NotFoundPage
  const onHome = page?.path === "/"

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
          <a href="/" className="flex items-center gap-3" aria-label="Xwerse home">
            <Logo />
            <Wordmark className="text-lg sm:text-xl" />
          </a>
          <div className="flex items-center gap-3">
            <span className="chip hidden md:inline-flex">
              <span className="chip-dot" />
              Free &middot; Private
            </span>
            <nav className="flex items-center gap-1.5 text-sm">
              <a
                href="/#tools"
                aria-current={onHome ? "page" : undefined}
                className={`rounded-lg border px-3 py-1.5 font-medium transition ${
                  onHome
                    ? "border-gold-500/40 bg-gold-500/15 text-gold-200"
                    : "border-transparent text-mist-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                Tools
              </a>
            </nav>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:py-14">
        <Page />
      </main>

      <footer className="mx-auto max-w-5xl space-y-4 border-t border-white/10 px-4 pb-12 pt-8 text-center text-xs text-mist-500">
        <p>
          Xwerse tools run in your browser. Product and company names mentioned belong to their
          respective owners.
        </p>
        <p className="font-mono uppercase tracking-[0.12em]">
          <a href="/#tools" className="hover:text-gold-300">Tools</a>
          {" / "}
          <a href="/privacy.html" className="hover:text-gold-300">Privacy</a>
          {" / "}
          <a href="/terms.html" className="hover:text-gold-300">Terms</a>
          {" / "}
          <a href="/credits.html" className="hover:text-gold-300">Credits</a>
        </p>
        <p>&copy; 2026 Xwerse</p>
      </footer>
    </div>
  )
}
