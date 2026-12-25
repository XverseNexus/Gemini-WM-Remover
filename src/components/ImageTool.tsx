import { useMemo, useRef, useState, type ReactNode } from "react"
import Dropzone from "./Dropzone"
import CompareSlider from "./CompareSlider"
import { removeFromFile, type ProcessResult } from "../lib/imageProcessor"
import { canShareFiles, isTouchDevice } from "../lib/device"

function formatBytes(n: number) {
  return n < 1048576 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1048576).toFixed(1)} MB`
}

function Row({ label, value, tone }: { label: string; value: ReactNode; tone?: "good" | "warn" }) {
  const color = tone === "good" ? "text-gold-300" : tone === "warn" ? "text-amber-300" : "text-mist-300"
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-white/5 py-2 last:border-0">
      <dt className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-mist-500">{label}</dt>
      <dd className={`text-right font-mono text-xs ${color}`}>{value}</dd>
    </div>
  )
}

export default function ImageTool() {
  const originalUrlRef = useRef<string | null>(null)
  const resultUrlRef = useRef<string | null>(null)
  const touch = useMemo(() => isTouchDevice(), [])

  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<ReactNode>(null)
  const [original, setOriginal] = useState<string | null>(null)
  const [result, setResult] = useState<ProcessResult | null>(null)
  const [shareFile, setShareFile] = useState<File | null>(null)
  const [name, setName] = useState("image")

  // Purane blob URLs free karo (phone ki memory bachti hai)
  function resetImage() {
    if (originalUrlRef.current) URL.revokeObjectURL(originalUrlRef.current)
    if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current)
    originalUrlRef.current = null
    resultUrlRef.current = null
    setOriginal(null)
    setResult(null)
    setShareFile(null)
  }

  async function runImage(file: File) {
    resetImage()
    setBusy(true)
    const base = file.name.replace(/\.[^.]+$/, "") || "image"
    setName(base)
    const originalUrl = URL.createObjectURL(file)
    originalUrlRef.current = originalUrl
    setOriginal(originalUrl)
    try {
      const res = await removeFromFile(file)
      resultUrlRef.current = res.url
      setResult(res)
      const out = new File([res.blob], `${base}-clean.png`, { type: "image/png" })
      setShareFile(canShareFiles(out) ? out : null)
    } catch (e) {
      console.error(e)
      const msg = e instanceof Error ? e.message : String(e)
      setError(`Processing failed: ${msg}. If this keeps happening, try a smaller image or a desktop browser.`)
    } finally {
      setBusy(false)
    }
  }

  function handleFile(file: File) {
    setError(null)
    if (file.type.startsWith("image/")) {
      void runImage(file)
    } else if (file.type.startsWith("video/")) {
      setError(
        <>
          This looks like a video. Please use the{" "}
          <a href="/gemini-watermark-remover/video" className="font-medium underline">Video Remover</a>.
        </>
      )
    } else {
      setError("Please choose an image (PNG, JPG or WebP).")
    }
  }

  async function shareImage() {
    if (!shareFile) return
    try {
      await navigator.share({ files: [shareFile], title: "Cleaned image" })
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError")) {
        setError("Sharing failed. Please use the Download button instead.")
      }
    }
  }

  return (
    <div className="space-y-6">
      <Dropzone
        accept="image/*"
        title={touch ? "Tap to choose your Gemini image" : "Drop your Gemini image here"}
        hint={`${touch ? "" : "or click to browse · "}processed on your device, never uploaded`}
        onFile={handleFile}
      />

      {error && (
        <p className="rounded-xl border border-red-400/30 bg-red-500/10 p-3 text-center text-sm text-red-200">{error}</p>
      )}

      {busy && original && (
        <div className="glass fade-up p-4">
          <div className="relative overflow-hidden rounded-xl">
            <img src={original} alt="" className="block h-auto w-full opacity-80" />
            <div className="scan-overlay" />
          </div>
          <p className="mt-3 text-center font-mono text-xs uppercase tracking-[0.18em] text-gold-300">
            Analyzing image...
          </p>
        </div>
      )}

      {result && original && (
        <div className="fade-up space-y-5">
          {!result.applied && (
            <p className="rounded-xl border border-amber-300/30 bg-amber-300/10 p-3 text-center text-sm text-amber-200">
              No Gemini watermark was detected, so the image is unchanged. Use the original file
              downloaded from Gemini, not a screenshot or a re-saved copy.
            </p>
          )}

          <CompareSlider before={original} after={result.url} />

          <div className="glass p-5">
            <p className="mb-2 font-mono text-[0.68rem] uppercase tracking-[0.18em] text-gold-400">Analysis report</p>
            <dl>
              <Row
                label="Watermark"
                value={result.applied ? "Detected and removed" : "Not detected"}
                tone={result.applied ? "good" : "warn"}
              />
              <Row
                label="Region"
                value={result.region ? `${result.region.size} x ${result.region.size} px at (${result.region.x}, ${result.region.y})` : "n/a"}
              />
              <Row label="Output" value={`${result.width} x ${result.height} px, PNG, ${formatBytes(result.blob.size)}`} />
              <Row label="Processed in" value={`${(result.elapsedMs / 1000).toFixed(2)} s`} />
              <Row label="Privacy" value="On this device only" tone="good" />
            </dl>
          </div>

          <div className="flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <a href={result.url} download={`${name}-clean.png`} className="btn-gold">
              Download PNG
            </a>
            {shareFile && (
              <button type="button" onClick={() => void shareImage()} className="btn-ghost">
                Save / Share
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
