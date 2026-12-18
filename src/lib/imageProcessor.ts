import { removeWatermarkFromImage } from "@pilio/gemini-watermark-remover"

export type ProcessResult = {
  blob: Blob
  url: string
  applied: boolean
  skipReason: string | null
  width: number
  height: number
  elapsedMs: number
  region: { x: number; y: number; size: number } | null
}

// Chrome/Edge me package OffscreenCanvas return karta hai (convertToBlob),
// purane browsers me normal canvas (toBlob). Dono handle karte hain.
async function canvasToPngBlob(canvas: any): Promise<Blob> {
  if (typeof canvas?.convertToBlob === "function") {
    return await canvas.convertToBlob({ type: "image/png" })
  }
  if (typeof canvas?.toBlob === "function") {
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (b: Blob | null) => (b ? resolve(b) : reject(new Error("PNG export failed"))),
        "image/png"
      )
    )
  }
  throw new Error("This browser cannot export the processed canvas")
}

// Sab kuch browser me hota hai. Koi upload / fetch nahi.
export async function removeFromFile(file: File): Promise<ProcessResult> {
  const srcUrl = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = srcUrl
    await img.decode()

    const t0 = performance.now()
    const { canvas, meta } = await removeWatermarkFromImage(img)
    const blob = await canvasToPngBlob(canvas)
    const elapsedMs = Math.round(performance.now() - t0)

    // Engine ne jo asli me detect kiya wahi report me dikhate hain
    const p = meta?.position
    const size = Number(p?.width ?? p?.size ?? 0)
    const region = p && size > 0 ? { x: Number(p.x), y: Number(p.y), size } : null

    return {
      blob,
      url: URL.createObjectURL(blob),
      applied: Boolean(meta?.applied),
      skipReason: meta?.skipReason ?? null,
      width: canvas.width,
      height: canvas.height,
      elapsedMs,
      region,
    }
  } finally {
    URL.revokeObjectURL(srcUrl)
  }
}
