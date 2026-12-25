import type { ReactNode } from "react"
import { getTool, getPage } from "../lib/site"

type Props = { slug: string; notice?: string; children: ReactNode }

// Har tool page ka common frame: breadcrumb + tabs (Overview / Image / Video ...) + notice
export default function ToolShell({ slug, notice, children }: Props) {
  const tool = getTool(slug)
  const current = getPage()?.path
  if (!tool) return <>{children}</>

  return (
    <div className="space-y-10">
      <div className="space-y-4">
        <nav aria-label="Breadcrumb" className="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-mist-500">
          <a href="/" className="hover:text-gold-300">Xwerse</a>
          <span className="mx-2">/</span>
          <a href={tool.path} className="hover:text-gold-300">{tool.name}</a>
        </nav>
        {tool.tabs.length > 1 && (
          <div className="flex flex-wrap gap-1.5 text-sm">
            {tool.tabs.map((t) => {
              const active = current === t.path
              return (
                <a
                  key={t.path}
                  href={t.path}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-lg border px-3 py-1.5 font-medium transition ${
                    active
                      ? "border-gold-500/40 bg-gold-500/15 text-gold-200"
                      : "border-white/10 text-mist-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {t.label}
                </a>
              )
            })}
          </div>
        )}
      </div>

      {children}

      {notice && <p className="text-center text-xs text-mist-500">{notice}</p>}
    </div>
  )
}
