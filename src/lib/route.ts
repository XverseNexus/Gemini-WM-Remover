// Har page ka apna URL hai (/, /image, /video). Normal links use hote hain,
// aur har URL ka prerendered HTML build me banta hai (SEO ke liye).
export type Route = "home" | "image" | "video"

export function getRoute(pathname?: string): Route {
  const raw = pathname ?? (typeof window !== "undefined" ? window.location.pathname : "/")
  const p = raw.replace(/\/+$/, "") || "/"
  if (p === "/image") return "image"
  if (p === "/video") return "video"
  return "home"
}
