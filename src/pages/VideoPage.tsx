import VideoTool from "../components/VideoTool"
import ToolShell from "../components/ToolShell"
import { GEMINI_NOTICE } from "./GeminiOverviewPage"

const FAQ = [
  {
    q: "Why is the video tool in Beta?",
    a: "Video is much heavier than images and results depend on the scene. On dark, smooth backgrounds a faint trace of the watermark can remain, and very long or very large videos can be slow or fail on phones.",
  },
  {
    q: "Is my audio kept?",
    a: "Yes, when the original audio format is supported by MP4 it is passed through unchanged.",
  },
  {
    q: "Which videos and devices work?",
    a: "Videos from Gemini and Veo. Desktop Chrome and Edge work best. On phones, Chrome (Android) and Safari 16.4+ (iPhone) can work for short clips. Firefox on Android does not support the video features this tool needs.",
  },
  {
    q: "What is the file size limit?",
    a: "There is no hard limit, but under 100MB is recommended on desktop and under 60MB on phones. The whole video is processed in your device memory.",
  },
  {
    q: "Is my video uploaded?",
    a: "No. Processing happens inside your browser. The first time, about 40MB of AI files are downloaded once and then cached.",
  },
]

export default function VideoPage() {
  return (
    <ToolShell slug="gemini-watermark-remover" notice={GEMINI_NOTICE}>
      <div className="space-y-12">
        <section className="space-y-4 text-center">
          <span className="chip fade-up">
            <span className="chip-dot" />
            Video Remover &middot; Beta
          </span>
          <h1 className="fade-up font-display text-2xl leading-tight tracking-wide sm:text-4xl">
            Gemini and Veo <span className="text-gold">Video Watermark Remover</span>
          </h1>
          <p className="fade-up mx-auto max-w-2xl text-mist-300">
            Drop a video from Gemini or Veo. The watermark is detected and removed automatically, and
            your audio is kept. Free and private: nothing is uploaded.
          </p>
        </section>

        <VideoTool />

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
          Have an image instead? Try the{" "}
          <a href="/gemini-watermark-remover/image" className="font-medium text-gold-400 underline">Image Remover</a>.
        </p>
      </div>
    </ToolShell>
  )
}
