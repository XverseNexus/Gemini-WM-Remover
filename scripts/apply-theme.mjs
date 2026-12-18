// Build me chalta hai (patch-video-ui.mjs ke baad). Do kaam:
//  1) Video engine page (iframe) ko dark + gold theme deta hai, taaki site ke saath ek jaisa dikhe.
//  2) Static legal pages (privacy, terms, credits) ko wahi dark theme + favicon deta hai.
//  3) Fonts (SIL OFL 1.1) ke licence text files site ke saath /licenses/ me rakhta hai.
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const dist = path.join(root, "dist")

function injectBeforeHead(html, snippet, label) {
  if (!html.includes("</head>")) {
    console.error(`apply-theme: </head> not found in ${label}. Build stopped.`)
    process.exit(1)
  }
  return html.replace("</head>", () => `${snippet}</head>`)
}

// ---------------------------------------------------------------------------
// 1) Video engine (html.clean = normal user mode; debug mode untouched)
// ---------------------------------------------------------------------------
const ENGINE_THEME = `
<style id="gwr-theme">
  html.clean {
    color-scheme: dark;
    --bg: #05060a; --panel: rgba(255,255,255,0.035); --panel-2: rgba(255,255,255,0.07);
    --text: #ecebe0; --text-muted: #a3a293; --border: rgba(255,255,255,0.10); --border-hover: rgba(213,189,27,0.55);
    --primary: #d5bd1b; --primary-hover: #e6cf3a; --accent: #d5bd1b; --accent-hover: #e6cf3a;
    --danger: #ff7a7a; --warn: #e6cf3a; --success: #7fe3a0;
    font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  }
  html.clean h1 { color: var(--text); }
  html.clean .panel { background: var(--panel); box-shadow: 0 1px 0 rgba(255,255,255,0.05) inset, 0 20px 50px -30px #000; }
  html.clean .panel-head, html.clean .compare-controls, html.clean .note, html.clean .auto-summary { background: rgba(255,255,255,0.03); }
  html.clean button, html.clean .preset-row button, html.clean .compare-controls .play-toggle, html.clean .download-link {
    background: rgba(255,255,255,0.06); color: var(--text); border-color: var(--border);
  }
  html.clean button:hover:not(:disabled), html.clean .download-link:hover:not([aria-disabled="true"]), html.clean .compare-controls .play-toggle:hover:not(:disabled) {
    background: rgba(213,189,27,0.14); border-color: var(--border-hover);
  }
  html.clean .primary, html.clean .download-link:not([aria-disabled="true"]) {
    background: linear-gradient(135deg, #efe17a, #d5bd1b 60%, #b9a114); color: #0a0a05; border-color: transparent; font-weight: 650;
    box-shadow: 0 10px 30px -10px rgba(213,189,27,0.6);
  }
  html.clean .compare-player { background: #0a0b0e; }
  html.clean .compare-pane { background: #05060a; }
  html.clean .empty { background: transparent; color: var(--text-muted); }
  html.clean .progress { background: rgba(255,255,255,0.08); }
  html.clean .progress > div { background: linear-gradient(90deg, #a8920f, #e6cf3a); box-shadow: 0 0 16px rgba(230,207,58,0.6); }
  html.clean input[type="number"], html.clean select { background: rgba(255,255,255,0.06); color: var(--text); }
  html.clean .status[data-tone="error"] { background: rgba(239,68,68,0.12); border-color: rgba(239,68,68,0.4); }
  html.clean .status[data-tone="warn"] { background: rgba(230,207,58,0.10); border-color: rgba(230,207,58,0.4); }
  html.clean .status[data-tone="success"] { background: rgba(127,227,160,0.10); border-color: rgba(127,227,160,0.4); }
</style>
`

const enginePath = path.join(dist, "video-engine", "video-preview.html")
let engine = await readFile(enginePath, "utf8")
engine = injectBeforeHead(engine, ENGINE_THEME, "video engine page")
await writeFile(enginePath, engine, "utf8")

// ---------------------------------------------------------------------------
// 2) Legal pages
// ---------------------------------------------------------------------------
const LEGAL_THEME = `
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<meta name="theme-color" content="#030304" />
<style id="gwr-theme">
  html { background: #030304 !important; }
  body { background: #030304 !important; color: #ecebe0 !important; font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif !important; }
  h1 { background: linear-gradient(110deg, #f6ee9b, #e6cf3a 45%, #a8920f); -webkit-background-clip: text; background-clip: text; color: transparent !important; letter-spacing: 0.01em; }
  h2 { color: #d5bd1b !important; }
  a { color: #e6cf3a !important; }
  a:hover { color: #f6ee9b !important; }
  nav { display: flex; flex-wrap: wrap; gap: 14px; padding-bottom: 14px; margin-bottom: 8px; border-bottom: 1px solid rgba(255,255,255,0.1); }
  nav a { margin-right: 0 !important; }
  .muted { color: #8a897b !important; opacity: 1 !important; }
  pre { background: rgba(255,255,255,0.04) !important; border: 1px solid rgba(255,255,255,0.09); color: #cfcebf; }
</style>
`

for (const file of ["privacy.html", "terms.html", "credits.html"]) {
  const p = path.join(dist, file)
  const html = await readFile(p, "utf8")
  await writeFile(p, injectBeforeHead(html, LEGAL_THEME, file), "utf8")
}

// ---------------------------------------------------------------------------
// 3) Font licences (OFL ki shart: licence text har copy ke saath jaana chahiye)
// ---------------------------------------------------------------------------
const licDir = path.join(dist, "licenses")
await mkdir(licDir, { recursive: true })
await copyFile(path.join(root, "node_modules", "@fontsource", "michroma", "LICENSE"), path.join(licDir, "michroma-OFL.txt"))
await copyFile(path.join(root, "node_modules", "@fontsource-variable", "inter", "LICENSE"), path.join(licDir, "inter-OFL.txt"))

console.log("Theme applied: video engine + legal pages + font licences")
