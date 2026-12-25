import data from "../data/site.json"

export type Tool = {
  slug: string
  name: string
  short: string
  category: string
  tags: string[]
  icon: string
  path: string
  added: string
  tabs: { label: string; path: string }[]
}

export type PageMeta = {
  path: string
  component: string
  title: string
  description: string
  h1: string
  text: string
}

export const SITE = data.site
export const CATEGORIES = data.categories
export const TOOLS = data.tools as Tool[]
export const PAGES = data.pages as PageMeta[]

export function normalizePath(p: string): string {
  const x = p.replace(/\/index\.html$/, "").replace(/\/+$/, "")
  return x === "" ? "/" : x
}

// Current URL ka page record. Na mile to null (App me "page not found" dikhta hai).
export function getPage(pathname?: string): PageMeta | null {
  const raw = pathname ?? (typeof window !== "undefined" ? window.location.pathname : "/")
  const path = normalizePath(raw)
  return PAGES.find((p) => p.path === path) ?? null
}

export function getTool(slug: string): Tool | undefined {
  return TOOLS.find((t) => t.slug === slug)
}

// Naye tool pe "New" chip (default: 45 din)
export function isNew(added: string, days = 45): boolean {
  const t = Date.parse(added)
  return Number.isFinite(t) && Date.now() - t < days * 86400000
}
