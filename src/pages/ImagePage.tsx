import ImageTool from "../components/ImageTool"
import ToolShell from "../components/ToolShell"
import { GEMINI_NOTICE } from "./GeminiOverviewPage"

const FAQ = [
  {
    q: "Is it really free and private?",
    a: "Yes. The image is processed inside your browser and is never uploaded to a server. There is no account and no limit.",
  },
  {
    q: "It says no watermark was detected. Why?",
    a: "The tool looks for the Gemini watermark at the sizes and positions Gemini actually produces. Screenshots, cropped, resized or re-saved copies often do not match. Use the original file downloaded from Gemini.",
  },
  {
    q: "A faint mark is still visible. Can that happen?",
    a: "Sometimes. Heavily compressed or resized copies and some detailed backgrounds can leave a faint trace. The original file gives the best result.",
  },
  {
    q: "Does it remove SynthID or other hidden watermarks?",
    a: "No. It only removes the visible corner mark. Invisible watermarks are not touched.",
  },
  {
    q: "Which images work?",
    a: "Images from Gemini and Nano Banana in their standard output sizes, and 16:9 exports from Google Flow. Google changes its watermark from time to time, so a very new format may need an update.",
  },
]

export default function ImagePage() {
  return (
    <ToolShell slug="gemini-watermark-remover" notice={GEMINI_NOTICE}>
      <div className="space-y-12">
        <section className="space-y-4 text-center">
          <span className="chip fade-up">
            <span className="chip-dot" />
            Image Remover
          </span>
          <h1 className="fade-up font-display text-2xl leading-tight tracking-wide sm:text-4xl">
            Gemini Image <span className="text-gold">Watermark Remover</span>
          </h1>
          <p className="fade-up mx-auto max-w-2xl text-mist-300">
            Drop an image from Gemini or Nano Banana and get a clean PNG. Free, private, and it works
            in your browser on phone or desktop.
          </p>
        </section>

        <ImageTool />

        <section className="glass p-7">
          <h2 className="font-display text-sm tracking-wide text-gold-300">For the best result</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-mist-300">
            <li>Use the original image you downloaded from Gemini, not a screenshot.</li>
            <li>Avoid re-saving, resizing or sending it through chat apps before cleaning it.</li>
            <li>Keep your original file. The tool saves the result as a new PNG.</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-lg tracking-wide">Questions</h2>
          <div className="faq glass divide-y divide-white/10">
            {FAQ.map((item) => (
              <details key={item.q} className="p-5">
                <summary className="font-medium">{item.q}</summary>
                <p className="mt-3 text-sm text-mist-300">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <p className="text-center text-sm text-mist-400">
          Have a video instead? Try the{" "}
          <a href="/gemini-watermark-remover/video" className="font-medium text-gold-400 underline">Video Remover</a>.
        </p>
      </div>
    </ToolShell>
  )
}
