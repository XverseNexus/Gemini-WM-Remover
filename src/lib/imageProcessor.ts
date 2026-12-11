import { removeWatermarkFromImage } from "@pilio/gemini-watermark-remover"

export type ProcessResult = {
  blob: Blob
  url: string
  applied: boolean
  width: number
  height: number
}

// Sab kuch browser me hota hai. Koi upload / fetch nahi.
export async function removeFromFile(file: File): Promise<ProcessResult> {
  const srcUrl = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = srcUrl
    await img.decode()

    const { canvas, meta } = await removeWatermarkFromImage(img)

    const blob: Blob = await new Promise((resolve, reject) =>
      canvas.toBlob(
        (b: Blob | null) => (b ? resolve(b) : reject(new Error("Export failed"))),
        "image/png"
      )
    )

    return {
      blob,
      url: URL.createObjectURL(blob),
      applied: Boolean(meta?.applied),
      width: canvas.width,
      height: canvas.height,
    }
  } finally {
    URL.revokeObjectURL(srcUrl)
  }
}
