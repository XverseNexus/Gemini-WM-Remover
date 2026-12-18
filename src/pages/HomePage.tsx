import type { ReactNode } from "react"
import Sparks from "../components/Sparks"

function Icon({ children }: { children: ReactNode }) {
  return (
    <span className="grid h-11 w-11 place-items-center rounded-xl border border-gold-500/30 bg-gold-500/10 text-gold-400">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </svg>
    </span>
  )
}

const STEPS = [
  { n: "01", t: "Drop", d: "Choose an image or video from Gemini. It stays on your device." },
  { n: "02", t: "Analyze", d: "The engine looks for the watermark and works out its exact size and position." },
  { n: "03", t: "Download", d: "Restore the pixels under the mark and save the clean file." },
]

export default function HomePage() {
  return (
    <div className="space-y-20">
      <section className="relative isolate overflow-hidden px-2 pb-6 pt-4 text-center sm:pt-10">
        <Sparks />
        <div className="relative space-y-6">
          <span className="chip fade-up">
            <span className="chip-dot" />
            AI engine ready
          </span>
          <h1 className="fade-up font-display text-3xl leading-tight tracking-wide sm:text-5xl">
            Erase the Gemini watermark
            <span className="text-gold block">in seconds.</span>
          </h1>
          <p className="fade-up mx-auto max-w-2xl text-base text-mist-300 sm:text-lg">
            Drop an image or video. Smart detection finds the mark and restores the pixels under it.
            Everything runs on your device, so nothing is ever uploaded.
          </p>
          <div className="fade-up flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a href="/image" className="btn-gold">Open the Image Remover</a>
            <a href="/video" className="btn-ghost">
              Open the Video Remover
              <span className="chip !py-1">Beta</span>
            </a>
          </div>
          <p className="font-mono text-[0.68rem] uppercase tracking-[0.2em] text-mist-500">
            No upload &middot; No sign-up &middot; Phone and desktop
          </p>
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-2">
        <a href="/image" className="glass spotlight group block p-7">
          <Icon>
            <rect x="3" y="4" width="18" height="16" rx="3" />
            <circle cx="9" cy="10" r="1.6" />
            <path d="M21 16l-5-5-8 8" />
          </Icon>
          <h2 className="mt-5 font-display text-base tracking-wide">Image Remover</h2>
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

        <a href="/video" className="glass spotlight group block p-7">
          <div className="flex items-start justify-between">
            <Icon>
              <rect x="3" y="5" width="14" height="14" rx="3" />
              <path d="M17 10l4-2v8l-4-2z" />
            </Icon>
            <span className="chip">Beta</span>
          </div>
          <h2 className="mt-5 font-display text-base tracking-wide">Video Remover</h2>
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

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="glass p-5">
          <Icon>
            <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
            <path d="M9 12l2 2 4-4" />
          </Icon>
          <h3 className="mt-4 font-medium">Private by design</h3>
          <p className="mt-1 text-sm text-mist-300">Your files are processed on your own device. No upload, no account.</p>
        </div>
        <div className="glass p-5">
          <Icon>
            <path d="M13 2L4 14h7l-1 8 9-12h-7z" />
          </Icon>
          <h3 className="mt-4 font-medium">Free, no sign-up</h3>
          <p className="mt-1 text-sm text-mist-300">Open the page, drop a file, download the result.</p>
        </div>
        <div className="glass p-5">
          <Icon>
            <rect x="7" y="2" width="10" height="20" rx="2.5" />
            <path d="M11 18h2" />
          </Icon>
          <h3 className="mt-4 font-medium">Phone and desktop</h3>
          <p className="mt-1 text-sm text-mist-300">Works in modern browsers on Android, iPhone, Windows, Mac and Linux.</p>
        </div>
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
  )
}
