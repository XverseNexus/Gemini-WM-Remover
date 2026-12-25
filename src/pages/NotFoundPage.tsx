export default function NotFoundPage() {
  return (
    <section className="space-y-5 py-16 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-gold-400">Error 404</p>
      <h1 className="font-display text-2xl tracking-wide sm:text-4xl">Page not found</h1>
      <p className="mx-auto max-w-md text-mist-300">
        This page does not exist, or it has moved. Head back to the tools.
      </p>
      <a href="/" className="btn-gold">Back to all tools</a>
    </section>
  )
}
