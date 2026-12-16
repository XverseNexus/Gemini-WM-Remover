import VideoTool from "../components/VideoTool"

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
    <div className="space-y-10">
      <section className="space-y-3 text-center">
        <h1 className="text-3xl font-bold sm:text-4xl">
          Gemini and Veo Video Watermark Remover{" "}
          <span className="ml-1 rounded bg-amber-100 px-2 py-0.5 align-middle text-sm font-medium text-amber-900">
            Beta
          </span>
        </h1>
        <p className="mx-auto max-w-2xl text-gray-600">
          Drop a video from Gemini or Veo. The watermark is detected and removed automatically, and
          your audio is kept. Free and private: nothing is uploaded.
        </p>
      </section>

      <VideoTool />

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Questions</h2>
        <div className="divide-y rounded-xl border">
          {FAQ.map((item) => (
            <details key={item.q} className="group p-4">
              <summary className="cursor-pointer font-medium">{item.q}</summary>
              <p className="mt-2 text-sm text-gray-700">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <p className="text-center text-sm text-gray-500">
        Have an image instead? Try the{" "}
        <a href="/image" className="font-medium text-blue-600 underline">Image Remover</a>.
      </p>
    </div>
  )
}
