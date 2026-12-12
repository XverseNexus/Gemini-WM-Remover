import { useEffect, useRef, useState } from "react"
import { removeFromFile, type ProcessResult } from "../lib/imageProcessor"

const ENGINE_URL = "/video-engine/video-preview.html?embed=1"
const BIG_VIDEO_BYTES = 100 * 1024 * 1024

const hasWebCodecs =
  typeof window !== "undefined" && "VideoDecoder" in window && "VideoEncoder" in window
const isMobile =
  typeof navigator !== "undefined" && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
const videoSupported = hasWebCodecs && !isMobile

type VideoJob = { file: File; key: number }

export default function Tool() {
  const inputRef = useRef<HTMLInputElement>(null)
  const iframeRef = useRef<HTMLIFrameElement>(null)

  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Image state
  const [busy, setBusy] = useState(false)
  const [original, setOriginal] = useState<string | null>(null)
  const [result, setResult] = useState<ProcessResult | null>(null)
  const [name, setName] = useState("image")

  // Video state
  const [video, setVideo] = useState<VideoJob | null>(null)
  const [frameHeight, setFrameHeight] = useState(700)

  // Video engine page apni height bhejta hai, taaki iframe me scrollbar na aaye
  useEffect(() => {
    function onMessage(e: MessageEvent) {
      if (e.origin !== window.location.origin) return
      if (e.source !== iframeRef.current?.contentWindow) return
      if (e.data?.type === "gwr-height" && typeof e.data.height === "number") {
        setFrameHeight(Math.max(420, Math.ceil(e.data.height)))
      }
    }
    window.addEventListener("message", onMessage)
    return () => window.removeEventListener("message", onMessage)
  }, [])

  async function runImage(file: File) {
    setVideo(null)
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

  function runVideo(file: File) {
    if (!videoSupported) {
      setError("Video needs Desktop Chrome or Edge. Please open this page on a desktop browser.")
      return
    }
    setResult(null)
    setOriginal(null)
    setFrameHeight(700)
    setVideo({ file, key: Date.now() })
  }

  function handleFile(file: File | undefined) {
    if (!file) return
    setError(null)
    if (file.type.startsWith("image/")) {
      void runImage(file)
    } else if (file.type.startsWith("video/")) {
      runVideo(file)
    } else {
      setError("Please drop an image (PNG / JPG / WebP) or a video (MP4 / WebM / MOV).")
    }
  }

  // Iframe load hote hi video file engine ko bhej do
  function sendFileToEngine() {
    if (!video) return
    iframeRef.current?.contentWindow?.postMessage(
      { type: "gwr-file", file: video.file },
      window.location.origin
    )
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
        <p className="text-lg font-medium">Drop your Gemini image or video here</p>
        <p className="mt-1 text-sm text-gray-500">
          or click to browse. AI does the rest. Processed locally, never uploaded.
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*,video/*"
          className="hidden"
          onChange={(e) => {
            handleFile(e.target.files?.[0])
            e.target.value = ""
          }}
        />
      </div>

      <p className="rounded-lg bg-amber-50 p-3 text-center text-sm text-amber-900">
        <strong>Video processing is Beta.</strong> Please use Desktop Chrome or Edge only.
        Recommended file size &lt;100MB.
      </p>

      {error && <p className="rounded-lg bg-red-50 p-3 text-center text-red-700">{error}</p>}

      {busy && <p className="text-center text-gray-600">Processing...</p>}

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

      {video && (
        <div className="space-y-3">
          {video.file.size > BIG_VIDEO_BYTES && (
            <p className="rounded-lg bg-yellow-50 p-3 text-center text-sm text-yellow-800">
              This file is {(video.file.size / 1048576).toFixed(0)}MB. Large videos can be slow or
              fail. Under 100MB is recommended.
            </p>
          )}
          <iframe
            key={video.key}
            ref={iframeRef}
            src={ENGINE_URL}
            onLoad={sendFileToEngine}
            title="Video watermark remover"
            style={{ height: frameHeight }}
            className="w-full rounded-xl border-0"
          />
        </div>
      )}
    </div>
  )
}
