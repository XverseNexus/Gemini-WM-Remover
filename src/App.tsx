import { getRoute, type Route } from "./lib/route"
import HomePage from "./pages/HomePage"
import ImagePage from "./pages/ImagePage"
import VideoPage from "./pages/VideoPage"

const NAV: { route: Route; href: string; label: string }[] = [
  { route: "image", href: "/image", label: "Image Remover" },
  { route: "video", href: "/video", label: "Video Remover" },
]

export default function App() {
  const route = getRoute()

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <header className="border-b">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <a href="/" className="text-lg font-bold">
            Gemini Watermark Remover
          </a>
          <nav className="flex gap-2 text-sm font-medium">
            {NAV.map((item) => (
              <a
                key={item.route}
                href={item.href}
                aria-current={route === item.route ? "page" : undefined}
                className={`rounded-lg px-3 py-2 ${
                  route === item.route ? "bg-gray-900 text-white" : "bg-gray-100 hover:bg-gray-200"
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8">
        {route === "image" ? <ImagePage /> : route === "video" ? <VideoPage /> : <HomePage />}
      </main>

      <footer className="mx-auto max-w-4xl space-y-3 px-4 pb-10 text-center text-xs text-gray-400">
        <p>
          Removes only the visible Gemini watermark. Invisible SynthID is not removed. Use only on
          content you created or have the right to edit.
        </p>
        <p>
          <a href="/image" className="underline hover:text-gray-600">Image Remover</a>
          {" · "}
          <a href="/video" className="underline hover:text-gray-600">Video Remover</a>
          {" · "}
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
    </div>
  )
}
