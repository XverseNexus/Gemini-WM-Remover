import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import Dropzone from "./Dropzone"
import {
  checkVideoSupport,
  isMobileDevice,
  isTouchDevice,
  probeVideo,
  videoWarnings,
  type VideoSupport,
} from "../lib/device"

const ENGINE_URL = "/video-engine/video-preview.html?embed=1"

type VideoJob = { file: File; key: number }

export default function VideoTool() {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const mobile = useMemo(() => isMobileDevice(), [])
  const touch = useMemo(() => isTouchDevice(), [])

  const [videoSupport, setVideoSupport] = useState<VideoSupport | null>(null)
  const [error, setError] = useState<ReactNode>(null)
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

  async function runVideo(file: File) {
    const support = videoSupport ?? (await checkVideoSupport())
    if (!support.ok) {
      setVideo(null)
      setWarnings([])
      setError(
        <>
          {support.reason ?? "Video is not supported on this device."} Images still work everywhere:
          try the <a href="/gemini-watermark-remover/image" className="font-medium underline">Image Remover</a>.
        </>
      )
      return
    }
    const probe = await probeVideo(file)
    setWarnings(videoWarnings(file, probe, mobile))
    setFrameHeight(700)
    setVideo({ file, key: Date.now() })
  }

  function handleFile(file: File) {
    setError(null)
    if (file.type.startsWith("video/")) {
      void runVideo(file)
    } else if (file.type.startsWith("image/")) {
      setError(
        <>
          This looks like an image. Please use the{" "}
          <a href="/gemini-watermark-remover/image" className="font-medium underline">Image Remover</a>.
        </>
      )
    } else {
      setError("Please choose a video (MP4, WebM or MOV).")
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
      <Dropzone
        accept="video/*"
        title={touch ? "Tap to choose your Gemini or Veo video" : "Drop your Gemini or Veo video here"}
        hint={`${touch ? "" : "or click to browse · "}processed on your device, never uploaded`}
        onFile={handleFile}
      />

      {videoSupport && !videoSupport.ok ? (
        <p className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-center text-sm text-mist-300">
          <strong className="text-white">Video is not available on this device:</strong> {videoSupport.reason}{" "}
          <a href="/gemini-watermark-remover/image" className="font-medium text-gold-400 underline">Image Remover</a> works everywhere.
        </p>
      ) : (
        <p className="rounded-xl border border-gold-500/30 bg-gold-500/[0.06] p-3 text-center text-sm text-gold-200">
          <strong className="text-gold-300">Video is in Beta.</strong> Works best on desktop Chrome or Edge.
          Phones: Chrome (Android) or Safari 16.4+ (iPhone), short clips under 60MB. The first video
          downloads about 40MB of AI files once.
        </p>
      )}

      {error && (
        <p className="rounded-xl border border-red-400/30 bg-red-500/10 p-3 text-center text-sm text-red-200">{error}</p>
      )}

      {video && (
        <div className="fade-up space-y-3">
          {warnings.map((w) => (
            <p key={w} className="rounded-xl border border-amber-300/30 bg-amber-300/10 p-3 text-center text-sm text-amber-200">
              {w}
            </p>
          ))}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-2 sm:p-3">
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
        </div>
      )}
    </div>
  )
}
