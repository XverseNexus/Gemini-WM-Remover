export default function HomePage() {
  return (
    <div className="space-y-12">
      <section className="space-y-3 text-center">
        <h1 className="text-3xl font-bold sm:text-4xl">
          Remove the Gemini watermark from images and videos
        </h1>
        <p className="mx-auto max-w-2xl text-gray-600">
          Free, private and fast. Everything runs inside your browser, so your files are never
          uploaded. Works on phone and desktop.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <a
          href="/image"
          className="block rounded-2xl border border-gray-200 p-6 transition hover:border-blue-500 hover:shadow"
        >
          <h2 className="text-xl font-semibold">Image Watermark Remover</h2>
          <p className="mt-2 text-sm text-gray-600">
            For images from Gemini and Nano Banana, and Google Flow 16:9 exports. Drop an image and
            get a clean PNG, usually in about a second.
          </p>
          <span className="mt-4 inline-block font-medium text-blue-600">Open the image tool &rarr;</span>
        </a>

        <a
          href="/video"
          className="block rounded-2xl border border-gray-200 p-6 transition hover:border-blue-500 hover:shadow"
        >
          <h2 className="text-xl font-semibold">
            Video Watermark Remover{" "}
            <span className="ml-1 rounded bg-amber-100 px-2 py-0.5 align-middle text-xs font-medium text-amber-900">
              Beta
            </span>
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            For videos from Gemini and Veo. Audio is kept. Works best on desktop Chrome or Edge, and
            on newer phones for short clips.
          </p>
          <span className="mt-4 inline-block font-medium text-blue-600">Open the video tool &rarr;</span>
        </a>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Why people use it</h2>
        <ul className="grid gap-4 text-sm text-gray-700 sm:grid-cols-3">
          <li className="rounded-xl bg-gray-50 p-4">
            <strong className="block text-gray-900">Private by design</strong>
            Your files are processed on your own device. There is no upload and no account.
          </li>
          <li className="rounded-xl bg-gray-50 p-4">
            <strong className="block text-gray-900">Free, no sign-up</strong>
            Open the page, drop a file, download the result.
          </li>
          <li className="rounded-xl bg-gray-50 p-4">
            <strong className="block text-gray-900">Phone and desktop</strong>
            Works in modern browsers on Android, iPhone, Windows, Mac and Linux.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Good to know</h2>
        <ul className="list-disc space-y-2 pl-5 text-sm text-gray-700">
          <li>
            It removes only the <strong>visible</strong> Gemini mark. Invisible watermarks such as
            SynthID are not removed.
          </li>
          <li>
            Results are best on the original file downloaded from Gemini. Screenshots, resized or
            re-compressed copies may not be detected, or may leave a faint trace.
          </li>
          <li>
            Video results depend on the scene. On dark, smooth backgrounds a faint trace can remain.
          </li>
          <li>Use it only on content you created or have the right to edit.</li>
        </ul>
      </section>
    </div>
  )
}
