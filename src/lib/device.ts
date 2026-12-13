// Device / browser capability helpers.
// Rule: browser ka naam nahi, asli capability check karte hain.

export type VideoSupport = { ok: boolean; reason: string | null }
export type VideoProbe = { width: number; height: number; duration: number } | null

const MB = 1024 * 1024

export function isMobileDevice(): boolean {
  if (typeof navigator === "undefined") return false
  const iPadOS = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || iPadOS
}

export function isTouchDevice(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false
  return window.matchMedia("(pointer: coarse)").matches
}

let supportPromise: Promise<VideoSupport> | null = null

// Ek baar check hota hai, result cache rehta hai
export function checkVideoSupport(): Promise<VideoSupport> {
  if (!supportPromise) supportPromise = detectVideoSupport()
  return supportPromise
}

async function detectVideoSupport(): Promise<VideoSupport> {
  if (typeof window === "undefined") return { ok: false, reason: "Video is not available here." }
  const w = window as any

  if (!window.isSecureContext) {
    return { ok: false, reason: "Video needs a secure (https) connection." }
  }
  if (!w.VideoDecoder || !w.VideoEncoder) {
    return {
      ok: false,
      reason:
        "This browser cannot process video. Please use Chrome, Edge or Safari 16.4+ (Firefox on Android is not supported).",
    }
  }
  if (typeof w.OffscreenCanvas === "undefined") {
    return { ok: false, reason: "This browser is missing a graphics feature needed for video." }
  }
  try {
    const result = await w.VideoEncoder.isConfigSupported({
      codec: "avc1.42001f",
      width: 1280,
      height: 720,
      bitrate: 2000000,
      framerate: 24,
    })
    if (!result || !result.supported) {
      return { ok: false, reason: "This device cannot encode H.264 video in the browser." }
    }
  } catch {
    return { ok: false, reason: "Could not check video support on this device." }
  }
  return { ok: true, reason: null }
}

// Share sheet (iOS: "Save Image / Save Video" -> Photos, Android: Gallery / apps)
export function canShareFiles(file: File): boolean {
  try {
    return (
      typeof navigator !== "undefined" &&
      typeof navigator.share === "function" &&
      typeof navigator.canShare === "function" &&
      navigator.canShare({ files: [file] })
    )
  } catch {
    return false
  }
}

// Video ki size/duration chupke se padho (kuch download nahi hota)
export function probeVideo(file: File): Promise<VideoProbe> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file)
    const video = document.createElement("video")
    let finished = false

    const finish = (result: VideoProbe) => {
      if (finished) return
      finished = true
      URL.revokeObjectURL(url)
      video.removeAttribute("src")
      video.load()
      resolve(result)
    }

    video.preload = "metadata"
    video.muted = true
    video.onloadedmetadata = () =>
      finish({ width: video.videoWidth, height: video.videoHeight, duration: video.duration })
    video.onerror = () => finish(null)
    window.setTimeout(() => finish(null), 4000)
    video.src = url
  })
}

// Non-blocking warnings: phone pe RAM limit asli hai (MP4 poora memory me banta hai)
export function videoWarnings(file: File, probe: VideoProbe, mobile: boolean): string[] {
  const out: string[] = []
  const limit = mobile ? 60 : 100

  if (file.size > limit * MB) {
    out.push(
      `This file is ${Math.round(file.size / MB)}MB. ${
        mobile ? "Phones" : "Browsers"
      } can be slow or crash with videos over ${limit}MB. A shorter clip is safer.`
    )
  }
  if (probe && mobile) {
    if (probe.width * probe.height > 1920 * 1080 * 1.05) {
      out.push("This video is bigger than 1080p. Phones may run out of memory. A 720p or 1080p clip is safer.")
    }
    if (isFinite(probe.duration) && probe.duration > 30) {
      out.push(`This video is ${Math.round(probe.duration)}s long. On phones, clips under 30 seconds work best.`)
    }
  }
  return out
}
