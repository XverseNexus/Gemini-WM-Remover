import { useRef, useState } from "react"
import { removeFromFile, type ProcessResult } from "../lib/imageProcessor"

export default function ImageTool() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [original, setOriginal] = useState<string | null>(null)
  const [result, setResult] = useState<ProcessResult | null>(null)
  const [name, setName] = useState("image")

  async function handleFile(file: File | undefined) {
    if (!file) return
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file (PNG / JPG / WebP).")
      return
    }
    setError(null)
    setResult(null)
    setBusy(true)
    setName(file.name.replace(/\.[^.]+$/, ""))
    setOriginal(URL.createObjectURL(file))
    try {
      setResult(await removeFromFile(file))
    } catch (e) {
      console.error(e)
      const msg = e instanceof Error ? e.message : String(e)
      setError(`Processing failed: ${msg}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          handleFile(e.dataTransfer.files[0])
        }}
        className={`cursor-pointer rounded-2xl border-2 border-dashed p-12 text-center transition ${
          dragging ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-gray-400"
        }`}
      >
        <p className="text-lg font-medium">Drag & drop your Gemini image here</p>
        <p className="mt-1 text-sm text-gray-500">or click to browse. Processed locally, never uploaded.</p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>

      {busy && <p className="text-center text-gray-600">Processing...</p>}
      {error && <p className="rounded-lg bg-red-50 p-3 text-center text-red-700">{error}</p>}

      {result && original && (
        <div className="space-y-4">
          {!result.applied && (
            <p className="rounded-lg bg-yellow-50 p-3 text-center text-yellow-800">
              No Gemini watermark was detected, so the image is unchanged.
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
          <div className="text-center">
            <a
              href={result.url}
              download={`${name}-clean.png`}
              className="inline-block rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
            >
              Download PNG
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
