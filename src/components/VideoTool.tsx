const hasWebCodecs =
  typeof window !== "undefined" && "VideoDecoder" in window && "VideoEncoder" in window
const isMobile =
  typeof navigator !== "undefined" && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)

const ENGINE_URL = "/video-engine/video-preview.html"

export default function VideoTool() {
  const unsupported = isMobile || !hasWebCodecs

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-900">
        <strong>Video processing is Beta.</strong> Please use Desktop Chrome or Edge only.
        Recommended file size &lt;100MB.
      </div>

      {unsupported ? (
        <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-red-800">
          This browser/device does not support video processing. Please open this page on
          Desktop Chrome or Edge.
        </div>
      ) : (
        <>
          <iframe
            src={ENGINE_URL}
            title="Video watermark remover"
            className="h-[1100px] w-full rounded-xl border"
          />
          <p className="text-center text-sm text-gray-500">
            Layout cramped?{" "}
            <a
              href={ENGINE_URL}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-blue-600 underline"
            >
              Open the video tool in a full page
            </a>
          </p>
        </>
      )}
    </div>
  )
}
