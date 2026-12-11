const hasWebCodecs =
  typeof window !== "undefined" && "VideoDecoder" in window && "VideoEncoder" in window
const isMobile =
  typeof navigator !== "undefined" && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)

export default function VideoTool() {
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-900">
        <strong>Video processing is Beta.</strong> Please use Desktop Chrome or Edge only.
        Recommended file size &lt;100MB.
      </div>

      {(isMobile || !hasWebCodecs) && (
        <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-red-800">
          This browser/device does not support video processing. Please open this page on
          Desktop Chrome or Edge.
        </div>
      )}

      <div className="rounded-2xl border-2 border-dashed border-gray-300 p-12 text-center text-gray-500">
        Video tool coming soon. We are still verifying the package's browser video API.
      </div>
    </div>
  )
}
