// copy-video-engine.mjs ke BAAD chalta hai.
// Engine page ko "clean mode" deta hai: user ko sirf video dalna hai, baaki AI khud karta hai.
//   - advanced settings / video info / detection panels chhupte hain
//   - video load hote hi export apne aap start hota hai (Remove watermark button chhupa rehta hai,
//     sirf tab dikhta hai jab auto-start 4 sec me na chale; Stop button sirf processing ke time dikhta hai)
//   - parent page se file receive karta hai (ek hi dropzone) aur iframe ki height parent ko bhejta hai
//   - phones pe "Save / Share" button (iOS: share sheet se Photos me save)
// Owner ke liye debug mode: /video-engine/video-preview?debug=1  (sab controls dikhte hain, auto-start band,
// aur tumhari slider values export ke time overwrite nahi hoti)
import { readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const dest = path.join(root, "dist", "video-engine")
const pagePath = path.join(dest, "video-preview.html")
const jsPath = path.join(dest, "video-app.js")

function replaceOnce(text, from, to, label) {
  if (!text.includes(from)) {
    console.error(`patch-video-ui: anchor not found (${label}). Build stopped so a broken page is not deployed.`)
    process.exit(1)
  }
  return text.replace(from, () => to)
}

// ---------------------------------------------------------------------------
// HEAD: mode classes (flash se bachne ke liye sabse pehle) + CSS
// ---------------------------------------------------------------------------
const HEAD_SNIPPET = `
<script>
  (function () {
    var p = new URLSearchParams(location.search);
    var c = document.documentElement.classList;
    if (p.get("debug") !== "1") c.add("clean");
    if (p.get("embed") === "1") c.add("embed");
    // Debug mode: export shuru hote hi engine ka auto-preset slider values ko overwrite na kare
    if (p.get("debug") === "1") window.__gwrManual = true;
  })();
</script>
<style>
  html.clean header,
  html.clean .auto-summary,
  html.clean .note,
  html.clean #detectBtn,
  html.clean #resetBtn,
  html.clean:not(.manual-start) #processBtn,
  html.clean #cancelBtn:disabled,
  html.clean .adv,
  html.clean .panel:has(#metadata),
  html.clean .panel:has(#detection),
  html.clean .panel:has(#autoPresetSummary) > .panel-head { display: none !important; }

  html.embed body { min-height: 0; background: transparent; }
  html.embed .shell { width: 100%; padding: 0 0 8px; }
  html.embed #dropzone { display: none !important; }
</style>
`

// ---------------------------------------------------------------------------
// BODY: file handoff + auto start + resize
// ---------------------------------------------------------------------------
const BODY_SNIPPET = `
<script>
  (function () {
    var params = new URLSearchParams(location.search);
    var embed = params.get("embed") === "1";
    var debug = params.get("debug") === "1";
    var fileInput = document.getElementById("fileInput");
    var status = document.getElementById("status");
    var processBtn = document.getElementById("processBtn");

    // 1) Parent page se file receive karo (ek hi dropzone ke liye)
    window.addEventListener("message", function (e) {
      if (e.origin !== location.origin) return;
      var d = e.data;
      if (!d || d.type !== "gwr-file" || !d.file || !fileInput) return;
      try {
        var dt = new DataTransfer();
        dt.items.add(d.file);
        fileInput.files = dt.files;
        fileInput.dispatchEvent(new Event("change", { bubbles: true }));
      } catch (err) {
        console.error("File handoff failed", err);
      }
    });

    // 2) Video load hote hi export automatically start (debug mode me band)
    if (!debug && status && processBtn) {
      var armed = false;
      var loaded = /^(Video loaded|\\u89c6\\u9891\\u5df2\\u8f7d\\u5165)/;
      new MutationObserver(function () {
        var text = (status.textContent || "").trim();
        if (loaded.test(text)) {
          if (armed) return;
          armed = true;
          setTimeout(function () {
            if (!processBtn.disabled) processBtn.click();
          }, 300);
          // Safety net: agar 4 sec me start nahi hua, to manual button dikha do (user phans na jaye)
          setTimeout(function () {
            if (loaded.test((status.textContent || "").trim())) {
              document.documentElement.classList.add("manual-start");
            }
          }, 4300);
        } else {
          armed = false;
          document.documentElement.classList.remove("manual-start");
        }
      }).observe(status, { childList: true, characterData: true, subtree: true });
    }

    // 3) Embedded mode: height parent ko bhejo, aur browser ko file open karne se roko
    if (embed) {
      document.addEventListener("dragover", function (e) { e.preventDefault(); });
      document.addEventListener("drop", function (e) { e.preventDefault(); });

      var shell = document.querySelector(".shell");
      var postHeight = function () {
        if (window.parent === window || !shell) return;
        // body.scrollHeight shell se bahar nikle hue overflow ko bhi gin leta hai (iframe scrollbar fix)
        var h = Math.ceil(Math.max(shell.getBoundingClientRect().height, document.body.scrollHeight)) + 4;
        window.parent.postMessage({ type: "gwr-height", height: h }, location.origin);
      };
      if (window.ResizeObserver && shell) new ResizeObserver(postHeight).observe(shell);
      window.addEventListener("load", postHeight);
    }

    // 4) Phones: share sheet se save (iOS "Save Video" -> Photos). Download link waisa hi rehta hai.
    var dl = document.getElementById("downloadBtn");
    var coarse = !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
    var canShareVideo = false;
    try {
      canShareVideo = !!(navigator.share && navigator.canShare &&
        navigator.canShare({ files: [new File(["x"], "a.mp4", { type: "video/mp4" })] }));
    } catch (err) {}
    if (dl && coarse && canShareVideo) {
      var shareBtn = document.createElement("button");
      shareBtn.type = "button";
      shareBtn.id = "shareBtn";
      shareBtn.className = dl.className;
      shareBtn.style.gridColumn = "1 / -1";
      shareBtn.textContent = "Save / Share";
      shareBtn.setAttribute("aria-disabled", "true");
      dl.insertAdjacentElement("afterend", shareBtn);

      var sharedFile = null;
      var prepared = "";
      var syncShare = function () {
        var ready = dl.getAttribute("aria-disabled") === "false" && /^blob:/.test(dl.href || "");
        shareBtn.setAttribute("aria-disabled", ready ? "false" : "true");
        if (!ready) { sharedFile = null; prepared = ""; return; }
        if (prepared === dl.href) return;
        prepared = dl.href;
        var fileName = dl.getAttribute("download") || "video-clean.mp4";
        // File pehle se tayyar rakhte hain, taaki click pe share turant khule (iOS ko user gesture chahiye)
        try {
          fetch(dl.href)
            .then(function (r) { return r.blob(); })
            .then(function (b) { sharedFile = new File([b], fileName, { type: b.type || "video/mp4" }); })
            .catch(function () { sharedFile = null; });
        } catch (err) {
          sharedFile = null;
        }
      };
      new MutationObserver(syncShare).observe(dl, {
        attributes: true,
        attributeFilter: ["href", "aria-disabled", "download"]
      });
      shareBtn.addEventListener("click", function () {
        if (shareBtn.getAttribute("aria-disabled") === "true" || !sharedFile) return;
        navigator.share({ files: [sharedFile], title: "Cleaned video" }).catch(function () {});
      });
    }
  })();
</script>
`

// ---------------------------------------------------------------------------
// Apply
// ---------------------------------------------------------------------------
let html = await readFile(pagePath, "utf8")
html = replaceOnce(html, "</head>", `${HEAD_SNIPPET}</head>`, "</head>")
html = replaceOnce(html, '<script src="video-app.js"></script>', `<script src="video-app.js"></script>${BODY_SNIPPET}`, "video-app.js script tag")
html = replaceOnce(
  html,
  "Videos are processed on this page (use the Image tab for images). A 10-second 1080p MP4 works best in this MVP.",
  "Drop a video here. Everything is processed inside your browser.",
  "dropzone text"
)
html = replaceOnce(html, "Export video without watermark", "Remove watermark", "export button label")
await writeFile(pagePath, html, "utf8")

// JS messages: purane "Image tab" / "click export" wording ko naye flow ke hisaab se badlo
let js = await readFile(jsPath, "utf8")
js = replaceOnce(js, "Video loaded. Click export to use AI watermark removal.", "Video loaded. Starting watermark removal...", "video loaded message")
js = replaceOnce(js, "Images are handled in the Image tab.", "Images are processed on the main page.", "image hint 1")
js = replaceOnce(js, "Please use the Image tab.", "Please drop images on the main page.", "image hint 2")

// Debug/manual mode: export ke start me engine apna auto-preset controls pe laga deta tha
// (user ki slider values mit jaati thi). Manual flag ho to wo skip hota hai.
js = replaceOnce(
  js,
  "if(r)Bl(r.detection,r.metadata,{silent:!0});else{",
  "if(r)window.__gwrManual||Bl(r.detection,r.metadata,{silent:!0});else{",
  "manual preset skip 1"
)
js = replaceOnce(
  js,
  "Bl(h.detection,h.metadata,{silent:!0})}y1();",
  "window.__gwrManual||Bl(h.detection,h.metadata,{silent:!0})}y1();",
  "manual preset skip 2"
)
js = replaceOnce(
  js,
  "This browser does not support WebCodecs. Please use a recent Chrome or Edge.",
  "This browser does not support video processing. Please use a recent Chrome, Edge or Safari (16.4+).",
  "webcodecs message"
)
js = replaceOnce(
  js,
  "This browser does not support WebCodecs H.264/AVC encoding. Please use a recent Chrome or Edge.",
  "This device cannot encode H.264 video in the browser. Try a recent Chrome, Edge or Safari (16.4+).",
  "h264 message"
)
await writeFile(jsPath, js, "utf8")

console.log("Video UI patched: clean mode, auto-start, parent file handoff, mobile share")
