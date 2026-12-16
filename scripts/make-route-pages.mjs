// Build ke aakhir me chalta hai. dist/index.html se /image aur /video ke alag HTML pages banata hai,
// jinme apna title, description aur basic content hota hai. Isse Google aur social previews
// har page ko alag samajhte hain. React page load hone pe is content ko replace kar deta hai.
import { mkdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const dist = path.join(root, "dist")

const PAGES = {
  image: {
    title: "Gemini Image Watermark Remover - Free, Private, In Your Browser",
    description:
      "Remove the visible Gemini and Nano Banana watermark from images. Free, private, works on phone and desktop. Your image is never uploaded.",
    h1: "Gemini Image Watermark Remover",
    text: "Drop an image from Gemini or Nano Banana and get a clean PNG. Free, private, and it runs in your browser.",
  },
  video: {
    title: "Gemini and Veo Video Watermark Remover (Beta) - Free, Private",
    description:
      "Remove the visible Gemini and Veo watermark from videos, with audio kept. Free and private: processed in your browser, never uploaded. Beta.",
    h1: "Gemini and Veo Video Watermark Remover (Beta)",
    text: "Drop a video from Gemini or Veo. The watermark is detected and removed automatically in your browser, and your audio is kept.",
  },
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;")

function replaceOnce(text, pattern, replacement, label) {
  if (!pattern.test(text)) {
    console.error(`make-route-pages: anchor not found (${label}). Build stopped.`)
    process.exit(1)
  }
  return text.replace(pattern, () => replacement)
}

const base = await readFile(path.join(dist, "index.html"), "utf8")

for (const [route, page] of Object.entries(PAGES)) {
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
    `<p><a href="/">Home</a> &middot; <a href="/image">Image Remover</a> &middot; <a href="/video">Video Remover</a></p></main>`
  html = replaceOnce(html, /<div id="root"><\/div>/, `<div id="root">${fallback}</div>`, "root div")
  const dir = path.join(dist, route)
  await mkdir(dir, { recursive: true })
  await writeFile(path.join(dir, "index.html"), html, "utf8")
}

console.log("Route pages created: /image, /video")
