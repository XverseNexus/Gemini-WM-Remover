import { useState } from "react"
import ImageTool from "./components/ImageTool"
import VideoTool from "./components/VideoTool"

export default function App() {
  const [tab, setTab] = useState<"image" | "video">("image")

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <header className="border-b">
        <div className="mx-auto max-w-4xl px-4 py-4">
          <h1 className="text-xl font-bold">Gemini Watermark Remover</h1>
          <p className="text-sm text-gray-500">Free. 100% in your browser. No uploads.</p>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8">
        <div className="mb-6 flex gap-2">
          {(["image", "video"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-lg px-4 py-2 font-medium capitalize ${
                tab === t ? "bg-gray-900 text-white" : "bg-gray-100 hover:bg-gray-200"
              }`}
            >
              {t}
              {t === "video" && <span className="ml-2 text-xs opacity-70">Beta</span>}
            </button>
          ))}
        </div>

        {tab === "image" ? <ImageTool /> : <VideoTool />}

        <p className="mt-10 text-center text-xs text-gray-400">
          Removes only the visible Gemini watermark. Invisible SynthID is not removed.
        </p>
      </main>
    </div>
  )
}
