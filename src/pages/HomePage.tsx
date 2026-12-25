import { useMemo, useState, type ReactNode } from "react"
import Sparks from "../components/Sparks"
import ToolIcon from "../components/ToolIcon"
import { CATEGORIES, TOOLS, isNew } from "../lib/site"

const PRINCIPLES: { title: string; text: string; icon: ReactNode }[] = [
  {
    title: "Private by design",
    text: "Our tools run on your own device. Your files are never uploaded to a server.",
    icon: (
      <>
        <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
        <path d="M9 12l2 2 4-4" />
      </>
    ),
  },
  {
    title: "Free and open source",
    text: "No sign-up, no limits. Built on open-source projects, credited on our Credits page.",
    icon: <path d="M13 2L4 14h7l-1 8 9-12h-7z" />,
  },
  {
    title: "Works everywhere",
    text: "Made for modern browsers on Android, iPhone, Windows, Mac and Linux.",
    icon: (
      <>
        <rect x="7" y="2" width="10" height="20" rx="2.5" />
        <path d="M11 18h2" />
      </>
    ),
  },
]

export default function HomePage() {
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("all")

  const usedCategories = useMemo(
    () => CATEGORIES.filter((c) => TOOLS.some((t) => t.category === c.id)),
    []
  )

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return TOOLS.filter((t) => {
      if (category !== "all" && t.category !== category) return false
      if (!q) return true
      return `${t.name} ${t.short} ${t.tags.join(" ")}`.toLowerCase().includes(q)
    })
  }, [query, category])

  return (
    <div className="space-y-20">
      <section className="relative isolate overflow-hidden px-2 pb-6 pt-4 text-center sm:pt-10">
        <Sparks />
        <div className="relative space-y-6">
          <span className="chip fade-up">
            <span className="chip-dot" />
            Free &middot; Private &middot; Open source
          </span>
          <h1 className="fade-up font-display text-3xl leading-tight tracking-wide sm:text-5xl">
            Free tools that run{" "}
            <span className="text-gold block">in your browser.</span>
          </h1>
          <p className="fade-up mx-auto max-w-2xl text-base text-mist-300 sm:text-lg">
            Xwerse is a growing collection of simple, powerful tools. Drop a file, get the result.
            Everything is processed on your own device, so nothing is ever uploaded.
          </p>
          <p className="font-mono text-[0.68rem] uppercase tracking-[0.2em] text-mist-500">
            No upload &middot; No sign-up &middot; Phone and desktop
          </p>
        </div>
      </section>

      <section id="tools" className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="font-display text-lg tracking-wide sm:text-xl">Tools</h2>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {usedCategories.length > 1 && (
              <div className="flex flex-wrap gap-1.5 text-sm">
                {[{ id: "all", label: "All" }, ...usedCategories].map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategory(c.id)}
                    aria-pressed={category === c.id}
                    className={`rounded-lg border px-3 py-1.5 font-medium transition ${
                      category === c.id
                        ? "border-gold-500/40 bg-gold-500/15 text-gold-200"
                        : "border-white/10 text-mist-300 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            )}
            <label className="relative block">
              <span className="sr-only">Search tools</span>
              <svg className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mist-500" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tools"
                className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-2 pl-9 pr-3 text-sm text-white placeholder:text-mist-500 sm:w-60"
              />
            </label>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((t) => (
            <a key={t.slug} href={t.path} className="glass spotlight group block p-6">
              <div className="flex items-start justify-between">
                <ToolIcon name={t.icon} />
                {isNew(t.added) && <span className="chip">New</span>}
              </div>
              <h3 className="mt-5 font-display text-sm tracking-wide">{t.name}</h3>
              <p className="mt-2 text-sm text-mist-300">{t.short}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {t.tags.map((tag) => (
                  <span key={tag} className="rounded-md border border-white/10 px-2 py-0.5 font-mono text-[0.65rem] uppercase tracking-[0.12em] text-mist-400">
                    {tag}
                  </span>
                ))}
              </div>
              <span className="mt-5 inline-block font-medium text-gold-400 transition group-hover:translate-x-1">
                Open tool &rarr;
              </span>
            </a>
          ))}

          {!query && category === "all" && (
            <a
              href="https://github.com/XverseNexus/Gemini-WM-Remover/issues/new"
              className="group flex flex-col justify-center rounded-[1.25rem] border border-dashed border-white/15 p-6 text-center transition hover:border-gold-500/50 hover:bg-gold-500/[0.04]"
            >
              <span className="font-display text-sm tracking-wide">More tools coming</span>
              <span className="mt-2 text-sm text-mist-300">
                We add new free tools one by one. Tell us what you would like next.
              </span>
              <span className="mt-4 font-medium text-gold-400">Suggest a tool &rarr;</span>
            </a>
          )}
        </div>

        {visible.length === 0 && (
          <p className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-center text-sm text-mist-300">
            No tool matches your search yet. Try another word, or suggest a new tool.
          </p>
        )}
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {PRINCIPLES.map((p) => (
          <div key={p.title} className="glass p-5">
            <span className="grid h-11 w-11 place-items-center rounded-xl border border-gold-500/30 bg-gold-500/10 text-gold-400">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                {p.icon}
              </svg>
            </span>
            <h3 className="mt-4 font-medium">{p.title}</h3>
            <p className="mt-1 text-sm text-mist-300">{p.text}</p>
          </div>
        ))}
      </section>
    </div>
  )
}
