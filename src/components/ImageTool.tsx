import { useMemo, useRef, useState, type ReactNode } from "react"
import Dropzone from "./Dropzone"
import { removeFromFile, type ProcessResult } from "../lib/imageProcessor"
import { canShareFiles, isTouchDevice } from "../lib/device"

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
          <a href="/video" className="font-medium underline">Video Remover</a>.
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
        hint={`${touch ? "" : "or click to browse. "}AI does the rest. Processed on your device, never uploaded.`}
        onFile={handleFile}
      />

      {error && <p className="rounded-lg bg-red-50 p-3 text-center text-red-700">{error}</p>}
      {busy && <p className="text-center text-gray-600">Processing...</p>}

      {result && original && (
        <div className="space-y-4">
          {!result.applied && (
            <p className="rounded-lg bg-yellow-50 p-3 text-center text-yellow-800">
              No Gemini watermark was detected, so the image is unchanged. Use the original file
              downloaded from Gemini, not a screenshot or a re-saved copy.
            </p>
          )}
          <div className="grid gap-4 md:grid-cols-2">
            <figure>
              <figcaption className="mb-1 text-sm font-medium text-gray-600">Original</figcaption>
              <img src={original} className="w-full rounded-lg border" />
            </figure>
            <figure>
              <figcaption className="mb-1 text-sm font-medium text-gray-600">Cleaned</figcaption>
              <img src={result.url} className="w-full rounded-lg border" />
            </figure>
          </div>
          <div className="flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <a
              href={result.url}
              download={`${name}-clean.png`}
              className="inline-block rounded-lg bg-blue-600 px-6 py-3 text-center font-medium text-white hover:bg-blue-700"
            >
              Download PNG
            </a>
            {shareFile && (
              <button
                type="button"
                onClick={() => void shareImage()}
                className="rounded-lg border border-gray-300 px-6 py-3 font-medium text-gray-800 hover:bg-gray-50"
              >
                Save / Share
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
