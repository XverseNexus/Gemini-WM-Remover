// Build ke baad chalta hai: package ka ready-made browser video engine
// (video-app.js + ONNX models + onnxruntime wasm) ko dist/video-engine me copy karta hai.
// Isse 40MB binary files GitHub pe upload nahi karni padti.
import { access, cp, rm } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const src = path.join(root, "node_modules", "@pilio", "gemini-watermark-remover", "dist")
const dest = path.join(root, "dist", "video-engine")

try {
  await access(path.join(src, "video-preview.html"))
} catch {
  console.error(`Video engine files not found at: ${src}`)
  console.error("Run npm install first, and check the package version.")
  process.exit(1)
}

await rm(dest, { recursive: true, force: true })
await cp(src, dest, { recursive: true })
console.log(`Video engine copied to ${dest}`)
