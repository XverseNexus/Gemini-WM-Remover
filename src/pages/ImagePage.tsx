import ImageTool from "../components/ImageTool"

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
    <div className="space-y-10">
      <section className="space-y-3 text-center">
        <h1 className="text-3xl font-bold sm:text-4xl">Gemini Image Watermark Remover</h1>
        <p className="mx-auto max-w-2xl text-gray-600">
          Drop an image from Gemini or Nano Banana and get a clean PNG. Free, private, and it works
          in your browser on phone or desktop.
        </p>
      </section>

      <ImageTool />

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">For the best result</h2>
        <ul className="list-disc space-y-2 pl-5 text-sm text-gray-700">
          <li>Use the original image you downloaded from Gemini, not a screenshot.</li>
          <li>Avoid re-saving, resizing or sending it through chat apps before cleaning it.</li>
          <li>Keep your original file. The tool saves the result as a new PNG.</li>
        </ul>
      </section>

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
        Have a video instead? Try the{" "}
        <a href="/video" className="font-medium text-blue-600 underline">Video Remover</a>.
      </p>
    </div>
  )
}
