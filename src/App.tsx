import Tool from "./components/Tool"

export default function App() {
  return (
    <div className="min-h-screen bg-white text-gray-900">
      <header className="border-b">
        <div className="mx-auto max-w-4xl px-4 py-4">
          <h1 className="text-xl font-bold">Gemini Watermark Remover</h1>
          <p className="text-sm text-gray-500">Free. 100% in your browser. No uploads.</p>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8">
        <Tool />

        <p className="mt-10 text-center text-xs text-gray-400">
          Removes only the visible Gemini watermark. Invisible SynthID is not removed.
        </p>
      </main>
    </div>
  )
}
