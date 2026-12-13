import { useEffect, useMemo, useRef, useState } from "react"
import { removeFromFile, type ProcessResult } from "../lib/imageProcessor"
import {
  canShareFiles,
  checkVideoSupport,
  isMobileDevice,
  isTouchDevice,
  probeVideo,
  videoWarnings,
  type VideoSupport,
} from "../lib/device"

const ENGINE_URL = "/video-engine/video-preview.html?embed=1"

type VideoJob = { file: File; key: number }

export default function Tool() {
  const inputRef = useRef<HTMLInputElement>(null)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const originalUrlRef = useRef<string | null>(null)
  const resultUrlRef = useRef<string | null>(null)

  const mobile = useMemo(() => isMobileDevice(), [])
  const touch = useMemo(() => isTouchDevice(), [])

  const [videoSupport, setVideoSupport] = useState<VideoSupport | null>(null)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Image state
  const [busy, setBusy] = useState(false)
  const [original, setOriginal] = useState<string | null>(null)
  const [result, setResult] = useState<ProcessResult | null>(null)
  const [shareFile, setShareFile] = useState<File | null>(null)
  const [name, setName] = useState("image")

  // Video state
  const [video, setVideo] = useState<VideoJob | null>(null)
  const [warnings, setWarnings] = useState<string[]>([])
  const [frameHeight, setFrameHeight] = useState(700)

  // Device ki video capability ek baar check karo
  useEffect(() => {
    void checkVideoSupport().then(setVideoSupport)
  }, [])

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
    setVideo(null)
    setWarnings([])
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
      setError(
        `Processing failed: ${msg}. If this keeps happening, try a smaller image or a desktop browser.`
      )
    } finally {
      setBusy(false)
    }
  }

  async function runVideo(file: File) {
    resetImage()
    const support = videoSupport ?? (await checkVideoSupport())
    if (!support.ok) {
      setVideo(null)
      setWarnings([])
      setError(`${support.reason ?? "Video is not supported on this device."} Images still work everywhere.`)
      return
    }
    const probe = await probeVideo(file)
    setWarnings(videoWarnings(file, probe, mobile))
    setFrameHeight(700)
    setVideo({ file, key: Date.now() })
  }

  function handleFile(file: File | undefined) {
    if (!file) return
    setError(null)
    if (file.type.startsWith("image/")) {
      void runImage(file)
    } else if (file.type.startsWith("video/")) {
      void runVideo(file)
    } else {
      setError("Please choose an image (PNG / JPG / WebP) or a video (MP4 / WebM / MOV).")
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
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          handleFile(e.dataTransfer.files[0])
        }}
        className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition sm:p-12 ${
          dragging ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-gray-400"
        }`}
      >
        <p className="text-lg font-medium">
          {touch ? "Tap to choose your Gemini image or video" : "Drop your Gemini image or video here"}
        </p>
        <p className="mt-1 text-sm text-gray-500">
          {touch ? "" : "or click to browse. "}AI does the rest. Processed on your device, never uploaded.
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

      {videoSupport && !videoSupport.ok ? (
        <p className="rounded-lg bg-gray-100 p-3 text-center text-sm text-gray-700">
          <strong>Images work on this device.</strong> Video is not available here:{" "}
          {videoSupport.reason}
        </p>
      ) : (
        <p className="rounded-lg bg-amber-50 p-3 text-center text-sm text-amber-900">
          <strong>Video processing is Beta.</strong> Works best on desktop Chrome or Edge. Phones:
          Chrome (Android) or Safari 16.4+ (iPhone), short clips under 60MB. The first video
          downloads about 40MB of AI files once.
        </p>
      )}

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

      {video && (
        <div className="space-y-3">
          {warnings.map((w) => (
            <p key={w} className="rounded-lg bg-yellow-50 p-3 text-center text-sm text-yellow-800">
              {w}
            </p>
          ))}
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
