// Build ke baad chalta hai: package ka ready-made browser video engine
// (video-app.js + ONNX models + onnxruntime wasm) ko dist/video-engine me copy karta hai,
// aur uske hidden tuning controls ko English labels ke saath visible bana deta hai.
// Isse 40MB binary files GitHub pe upload nahi karni padti.
import { access, cp, readFile, rm, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const src = path.join(root, "node_modules", "@pilio", "gemini-watermark-remover", "dist")
const dest = path.join(root, "dist", "video-engine")
const page = path.join(dest, "video-preview.html")

try {
  await access(path.join(src, "video-preview.html"))
} catch {
  console.error(`Video engine files not found at: ${src}`)
  console.error("Run npm install first, and check the package version.")
  process.exit(1)
}

await rm(dest, { recursive: true, force: true })
await cp(src, dest, { recursive: true })

// ---- Hidden controls ko visible + labeled banana (sab element ids same rehte hain) ----
const ADVANCED_STYLE = `
<style>
  [hidden] { display: none !important; }
  .adv { border-top: 1px solid var(--border); padding-top: 12px; }
  .adv summary { cursor: pointer; font-weight: 600; font-size: 0.9rem; margin-bottom: 12px; }
  .adv-body { display: grid; gap: 14px; }
  .adv-hint { font-size: 0.8rem; color: var(--text-muted); margin: 0; }
</style>
`

const ADVANCED_BLOCK = `<details class="adv" open>
  <summary>Advanced settings</summary>
  <div class="adv-body">
    <p class="adv-hint">If a faint watermark ghost remains, increase Watermark strength and Residual cleanup, then export again.</p>
    <div class="field">
      <label>Watermark strength <span id="alphaGainValue">1.00</span></label>
      <input id="alphaGain" type="range" min="0.25" max="1.35" step="0.05">
    </div>
    <label class="check"><input id="adaptiveAlpha" type="checkbox"> Adaptive strength</label>
    <label class="check"><input id="highQualityCleanup" type="checkbox"> High quality cleanup</label>
    <div class="field">
      <label>Cleanup method</label>
      <select id="denoiseBackend">
        <option value="none">Off</option>
        <option value="canvas-edge-denoise">Canvas edge denoise</option>
        <option value="canvas-edge-band-denoise">Canvas edge band denoise</option>
        <option value="canvas-edge-core-denoise">Canvas edge core denoise</option>
        <option value="canvas-footprint-polish">Canvas footprint polish</option>
        <option value="canvas-temporal-delta-stabilize">Canvas temporal delta stabilize</option>
        <option value="canvas-temporal-match-delta-stabilize">Canvas temporal match delta stabilize</option>
        <option value="canvas-temporal-stabilize">Canvas temporal stabilize</option>
        <option value="canvas-texture-repair">Canvas texture repair</option>
        <option value="allenk-fdncnn-browser-spike">AI FDnCNN (ONNX)</option>
      </select>
    </div>
    <div class="field">
      <label>Edge cleanup <span id="edgeDenoiseStrengthValue">0.25</span></label>
      <input id="edgeDenoiseStrength" type="range" min="0" max="1" step="0.05">
    </div>
    <div class="field">
      <label>Residual cleanup <span id="residualCleanupValue">1.50</span></label>
      <input id="residualCleanup" type="range" min="0" max="1.80" step="0.05">
    </div>
    <div class="field">
      <label>Detection samples</label>
      <input id="sampleCount" type="number" min="4" max="24" step="1">
    </div>
    <div class="field">
      <label>Output bitrate (Mbps, empty = auto)</label>
      <input id="videoBitrateMbps" type="number" min="1" max="80" step="0.5">
    </div>
    <label class="check"><input id="allowLowConfidence" type="checkbox"> Allow low-confidence detection</label>
    <button id="relocatedReviewPresetBtn" type="button" hidden>Review preset</button>
  </div>
</details>`

let html = await readFile(page, "utf8")
const blockRe = /<div class="internal-controls" hidden>[\s\S]*?<\/div>/
if (!blockRe.test(html) || !html.includes("</head>")) {
  console.error("Video page structure changed; cannot patch advanced controls.")
  process.exit(1)
}
html = html.replace(blockRe, () => ADVANCED_BLOCK).replace("</head>", () => `${ADVANCED_STYLE}</head>`)
await writeFile(page, html, "utf8")

console.log(`Video engine copied to ${dest} (advanced controls enabled)`)
