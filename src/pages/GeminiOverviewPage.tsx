import ToolShell from "../components/ToolShell"

const STEPS = [
  { n: "01", t: "Drop", d: "Choose an image or video from Gemini. It stays on your device." },
  { n: "02", t: "Analyze", d: "The engine looks for the watermark and works out its exact size and position." },
  { n: "03", t: "Download", d: "Restore the pixels under the mark and save the clean file." },
]

export const GEMINI_NOTICE =
  "Independent tool, not affiliated with or endorsed by Google. Gemini and Veo are trademarks of Google LLC. Removes only the visible watermark; invisible SynthID is not removed."

export default function GeminiOverviewPage() {
  return (
    <ToolShell slug="gemini-watermark-remover" notice={GEMINI_NOTICE}>
      <div className="space-y-16">
        <section className="space-y-5 text-center">
          <span className="chip fade-up">
            <span className="chip-dot" />
            AI engine ready
          </span>
          <h1 className="fade-up font-display text-3xl leading-tight tracking-wide sm:text-5xl">
            Erase the Gemini watermark{" "}
            <span className="text-gold block">in seconds.</span>
          </h1>
          <p className="fade-up mx-auto max-w-2xl text-base text-mist-300 sm:text-lg">
            Drop an image or video. Smart detection finds the mark and restores the pixels under it.
            Everything runs on your device, so nothing is ever uploaded.
          </p>
          <div className="fade-up flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a href="/gemini-watermark-remover/image" className="btn-gold">Open the Image Remover</a>
            <a href="/gemini-watermark-remover/video" className="btn-ghost">
              Open the Video Remover
              <span className="chip !py-1">Beta</span>
            </a>
          </div>
        </section>

        <section className="grid gap-5 md:grid-cols-2">
          <a href="/gemini-watermark-remover/image" className="glass spotlight group block p-7">
            <h2 className="font-display text-base tracking-wide">Image Remover</h2>
            <p className="mt-2 text-sm text-mist-300">
              For images from Gemini and Nano Banana, and Google Flow 16:9 exports.
            </p>
            <ul className="mt-4 space-y-1.5 font-mono text-xs text-mist-400">
              <li>&gt; Smart watermark detection</li>
              <li>&gt; Restores the original pixels under the mark</li>
              <li>&gt; Usually done in about a second</li>
            </ul>
            <span className="mt-6 inline-block font-medium text-gold-400 transition group-hover:translate-x-1">
              Open the image tool &rarr;
            </span>
          </a>

          <a href="/gemini-watermark-remover/video" className="glass spotlight group block p-7">
            <div className="flex items-start justify-between">
              <h2 className="font-display text-base tracking-wide">Video Remover</h2>
              <span className="chip">Beta</span>
            </div>
            <p className="mt-2 text-sm text-mist-300">For videos from Gemini and Veo. Your audio is kept.</p>
            <ul className="mt-4 space-y-1.5 font-mono text-xs text-mist-400">
              <li>&gt; Frame-by-frame restoration</li>
              <li>&gt; On-device AI cleanup</li>
              <li>&gt; Works on desktop and newer phones</li>
            </ul>
            <span className="mt-6 inline-block font-medium text-gold-400 transition group-hover:translate-x-1">
              Open the video tool &rarr;
            </span>
          </a>
        </section>

        <section className="space-y-6">
          <h2 className="text-center font-display text-lg tracking-wide sm:text-xl">How it works</h2>
          <ol className="grid gap-4 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="glass spotlight p-6">
                <span className="font-mono text-xs tracking-[0.2em] text-gold-400">{s.n}</span>
                <h3 className="mt-2 font-display text-sm tracking-wide">{s.t}</h3>
                <p className="mt-2 text-sm text-mist-300">{s.d}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="glass p-7">
          <h2 className="font-display text-sm tracking-wide text-gold-300">Good to know</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-mist-300">
            <li>It removes only the <strong className="text-white">visible</strong> Gemini mark. Invisible watermarks such as SynthID are not removed.</li>
            <li>Results are best on the original file downloaded from Gemini. Screenshots, resized or re-compressed copies may not be detected, or may leave a faint trace.</li>
            <li>Video results depend on the scene. On dark, smooth backgrounds a faint trace can remain.</li>
            <li>Use it only on content you created or have the right to edit.</li>
          </ul>
        </section>
      </div>
    </ToolShell>
  )
}
