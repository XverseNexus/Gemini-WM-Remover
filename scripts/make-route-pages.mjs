// Build ke aakhir me chalta hai. src/data/site.json ke har page ke liye alag HTML banata hai
// (apna title, description aur basic content), taaki Google aur social previews har page ko
// alag samjhein. "/" ke liye dist/index.html hi update hota hai. React load hone pe content replace kar deta hai.
import { mkdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const dist = path.join(root, "dist")
const data = JSON.parse(await readFile(path.join(root, "src", "data", "site.json"), "utf8"))

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;")

function replaceOnce(text, pattern, replacement, label) {
  if (!pattern.test(text)) {
    console.error(`make-route-pages: anchor not found (${label}). Build stopped.`)
    process.exit(1)
  }
  return text.replace(pattern, () => replacement)
}

const base = await readFile(path.join(dist, "index.html"), "utf8")

// Crawlers aur no-JS users ke liye: har tool ka seedha link
const toolLinks = data.tools.map((t) => `<li><a href="${t.path}">${esc(t.name)}</a>: ${esc(t.short)}</li>`).join("")

function build(page) {
  let html = base
  html = replaceOnce(html, /<title>[\s\S]*?<\/title>/, `<title>${esc(page.title)}</title>`, "title")
  html = replaceOnce(
    html,
    /<meta name="description" content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${esc(page.description)}" />\n    <meta property="og:type" content="website" />\n    <meta property="og:title" content="${esc(page.title)}" />\n    <meta property="og:description" content="${esc(page.description)}" />`,
    "description"
  )
  const fallback =
    `<main style="max-width:56rem;margin:0 auto;padding:2rem 1rem;font-family:system-ui,sans-serif">` +
    `<h1>${esc(page.h1)}</h1><p>${esc(page.text)}</p>` +
    `<p><a href="/">Xwerse home</a></p><ul>${toolLinks}</ul></main>`
  return replaceOnce(html, /<div id="root"><\/div>/, `<div id="root">${fallback}</div>`, "root div")
}

for (const page of data.pages) {
  const html = build(page)
  if (page.path === "/") {
    await writeFile(path.join(dist, "index.html"), html, "utf8")
  } else {
    const dir = path.join(dist, page.path.replace(/^\/+/, ""))
    await mkdir(dir, { recursive: true })
    await writeFile(path.join(dir, "index.html"), html, "utf8")
  }
}

console.log(`Route pages created: ${data.pages.map((p) => p.path).join(", ")}`)
