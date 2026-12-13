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

        <footer className="mt-10 space-y-3 text-center text-xs text-gray-400">
          <p>
            Removes only the visible Gemini watermark. Invisible SynthID is not removed. Use only on
            content you created or have the right to edit.
          </p>
          <p>
            <a href="/privacy.html" className="underline hover:text-gray-600">Privacy</a>
            {" · "}
            <a href="/terms.html" className="underline hover:text-gray-600">Terms</a>
            {" · "}
            <a href="/credits.html" className="underline hover:text-gray-600">Credits</a>
          </p>
          <p>
            Independent tool, not affiliated with or endorsed by Google. Gemini and Veo are
            trademarks of Google LLC.
          </p>
        </footer>
      </main>
    </div>
  )
}
