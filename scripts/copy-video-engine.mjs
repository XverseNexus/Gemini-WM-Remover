// Build ke baad chalta hai: package ka ready-made browser video engine
// (video-app.js + ONNX models + onnxruntime wasm) ko dist/video-engine me copy karta hai,
// phir (1) hidden tuning controls ko English labels ke saath visible banata hai, aur
// (2) poore page + JS messages ko Chinese se English me translate karta hai.
// Isse 40MB binary files GitHub pe upload nahi karni padti.
import { access, cp, readFile, rm, writeFile } from "node:fs/promises"
import path from "node:path"
import vm from "node:vm"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const src = path.join(root, "node_modules", "@pilio", "gemini-watermark-remover", "dist")
const dest = path.join(root, "dist", "video-engine")
const pagePath = path.join(dest, "video-preview.html")
const jsPath = path.join(dest, "video-app.js")

const CJK = /[\u3400-\u9fff\uff00-\uffef\u3000-\u303f]/g

try {
  await access(path.join(src, "video-preview.html"))
} catch {
  console.error(`Video engine files not found at: ${src}`)
  console.error("Run npm install first, and check the package version.")
  process.exit(1)
}

await rm(dest, { recursive: true, force: true })
await cp(src, dest, { recursive: true })

// ---------------------------------------------------------------------------
// 1) Advanced controls: hidden -> visible + English labels (sab element ids same rehte hain)
// ---------------------------------------------------------------------------
const ADVANCED_STYLE = `
<style>
  [hidden] { display: none !important; }
  .adv { border-top: 1px solid var(--border); padding-top: 12px; }
  .adv summary { cursor: pointer; font-weight: 600; font-size: 0.9rem; margin-bottom: 12px; }
  .adv-body { display: grid; gap: 14px; }
  .adv-hint { font-size: 0.8rem; color: var(--text-muted); margin: 0; }
</style>
`

const ADVANCED_BLOCK = `<details class="adv" open>
  <summary>Advanced settings</summary>
  <div class="adv-body">
    <p class="adv-hint">If a faint watermark ghost remains, increase Watermark strength and Residual cleanup, then export again.</p>
    <div class="field">
      <label>Watermark strength <span id="alphaGainValue">1.00</span></label>
      <input id="alphaGain" type="range" min="0.25" max="1.35" step="0.05">
    </div>
    <label class="check"><input id="adaptiveAlpha" type="checkbox"> Adaptive strength</label>
    <label class="check"><input id="highQualityCleanup" type="checkbox"> High quality cleanup</label>
    <div class="field">
      <label>Cleanup method</label>
      <select id="denoiseBackend">
        <option value="none">Off</option>
        <option value="canvas-edge-denoise">Canvas edge denoise</option>
        <option value="canvas-edge-band-denoise">Canvas edge band denoise</option>
        <option value="canvas-edge-core-denoise">Canvas edge core denoise</option>
        <option value="canvas-footprint-polish">Canvas footprint polish</option>
        <option value="canvas-temporal-delta-stabilize">Canvas temporal delta stabilize</option>
        <option value="canvas-temporal-match-delta-stabilize">Canvas temporal match delta stabilize</option>
        <option value="canvas-temporal-stabilize">Canvas temporal stabilize</option>
        <option value="canvas-texture-repair">Canvas texture repair</option>
        <option value="allenk-fdncnn-browser-spike">AI FDnCNN (ONNX)</option>
      </select>
    </div>
    <div class="field">
      <label>Edge cleanup <span id="edgeDenoiseStrengthValue">0.25</span></label>
      <input id="edgeDenoiseStrength" type="range" min="0" max="1" step="0.05">
    </div>
    <div class="field">
      <label>Residual cleanup <span id="residualCleanupValue">1.50</span></label>
      <input id="residualCleanup" type="range" min="0" max="1.80" step="0.05">
    </div>
    <div class="field">
      <label>Detection samples</label>
      <input id="sampleCount" type="number" min="4" max="24" step="1">
    </div>
    <div class="field">
      <label>Output bitrate (Mbps, empty = auto)</label>
      <input id="videoBitrateMbps" type="number" min="1" max="80" step="0.5">
    </div>
    <label class="check"><input id="allowLowConfidence" type="checkbox"> Allow low-confidence detection</label>
    <button id="relocatedReviewPresetBtn" type="button" hidden>Review preset</button>
  </div>
</details>`

// ---------------------------------------------------------------------------
// 2) Translation tables
// ---------------------------------------------------------------------------

// HTML + fragment fallback (lambi strings pehle apply hoti hain)
const FRAGMENTS = {
  '<html lang="zh-CN">': '<html lang="en">',
  "Gemini 视频水印本地处理 MVP": "Gemini Video Watermark Remover (Local MVP)",
  "WebCodecs + Mediabunny，文件只在浏览器内解码、逐帧处理、重新封装 MP4。":
    "WebCodecs + Mediabunny. Files are decoded, processed frame by frame and re-muxed to MP4 entirely inside your browser.",
  "当前范围：右下角 72px Gemini/Veo 风格水印；视频轨重编码，兼容音频轨自动透传。":
    "Current scope: 72px Gemini/Veo-style watermark in the bottom-right corner. The video track is re-encoded; compatible audio is passed through automatically.",
  "视频会在本页处理，图片会回到单图对比页。10 秒 1080p MP4 样例最适合当前 MVP。":
    "Videos are processed on this page (use the Image tab for images). A 10-second 1080p MP4 works best in this MVP.",
  "选择视频后自动检测水印，导出时使用本地 AI 模型清理。":
    "After you choose a video, the watermark is detected automatically and cleaned with a local AI model on export.",
  "导出会重新编码视频轨，并在 MP4 支持原音频编码时透传音频轨。":
    "Export re-encodes the video track and passes the audio track through when MP4 supports its original codec.",
  "Before / After 对比": "Before / After Comparison",
  "选择或拖入图片 / 视频": "Select or drop a video",
  "导出完成后显示右侧对比": "The processed result appears here after export",
  "自动导出无水印视频": "Export video without watermark",
  "AI 自动处理": "AI auto processing",
  "等待载入视频": "Waiting for video to load",
  "先检测或直接导出": "Detect first, or just export",
  "音频未保留：": "Audio not kept: ",
  "音频已保留：": "Audio kept: ",
  "比例推断，实验性": "Inferred from aspect ratio (experimental)",
  "1920x1080 已确认": "1920x1080 confirmed",
  "迁移锚点复核预设": "Review preset",
  "视频对比": "Video comparison",
  "播放进度": "Playback progress",
  "处理设置": "Processing settings",
  "批量队列": "Batch queue",
  "处理进度": "Processing progress",
  "等待视频": "Waiting for video",
  "选择文件": "Choose file",
  "自动处理": "Auto processing",
  "检测水印": "Detect watermark",
  "停止处理": "Stop",
  "下载结果": "Download result",
  "视频信息": "Video info",
  "检测结果": "Detection result",
  "视频码率": "Video bitrate",
  "水印规格": "Watermark spec",
  "均值分数": "Mean score",
  "低置信": "Low confidence",
  "可导出": "Ready to export",
  "播放": "Play",
  "暂停": "Pause",
  "重置": "Reset",
  "尺寸": "Size",
  "时长": "Duration",
  "帧率": "Frame rate",
  "候选": "Candidate",
  "位置": "Position",
  "大小": "Size",
  "投票": "Votes",
  "状态": "Status",
  "，": ", ",
  "。": ". ",
  "：": ": ",
  "；": "; ",
}

// JS ke poore string literals (decoded Chinese -> English). Quotes/backticks use mat karna.
const LITERALS = {
  抽帧: "Sampling",
  未知: "Unknown",
  播放: "Play",
  暂停: "Pause",
  开始: "Start",
  完成: "Done",
  检测中: "Detecting",
  低置信: "Low confidence",
  处理中: "Processing",
  排队中: "Queued",
  已跳过: "Skipped",
  已取消: "Cancelled",
  读取视频: "Reading video",
  匹配水印: "Matching watermark",
  检测完成: "Detection done",
  准备就绪: "Ready",
  检测失败: "Detection failed",
  导出失败: "Export failed",
  "处理中…": "Processing...",
  "失败 ✗": "Failed \\u2717",
  等待视频: "Waiting for video",
  "已完成 ✓": "Completed \\u2713",
  读取视频失败: "Failed to read video",
  "${w} 帧": "${w} frames",
  去水印已完成: "Watermark removal completed",
  "AI 自动处理": "AI auto processing",
  "导出中 ${R}": "Exporting ${R}",
  "不支持的文件类型。": "Unsupported file type.",
  "本地文件暂存失败。": "Failed to stage the local file.",
  "AI 去水印已完成": "AI watermark removal completed",
  "本地文件暂存已取消。": "Local file staging was cancelled.",
  无法从视频中抽取检测帧: "Could not extract detection frames from the video",
  "视频导出失败，输出为空": "Video export failed: the output is empty",
  "无法打开本地文件暂存。": "Could not open local file staging.",
  "读取本地文件暂存失败。": "Failed to read the staged local file.",
  "正在抽帧检测水印...": "Sampling frames to detect the watermark...",
  "正在检测水印候选...": "Detecting watermark candidates...",
  文件中没有可处理的视频轨: "No processable video track found in the file",
  "读取本地文件暂存已取消。": "Reading the staged local file was cancelled.",
  "抽帧 ${a}/${i}": "Sampling ${a}/${i}",
  "正在读取视频元数据...": "Reading video metadata...",
  "正在停止处理并释放资源…": "Stopping and releasing resources...",
  "正在进入图片调试流程...": "Switching to the image flow...",
  "正在抽帧检测右下角水印...": "Sampling frames to detect the bottom-right watermark...",
  "当前环境没有可用 Canvas": "Canvas is not available in this environment",
  "已自动选择：${r.label}。": "Automatically selected: ${r.label}.",
  "读取视频暂存失败，请重新选择文件。": "Failed to stage the video. Please choose the file again.",
  "无法创建 2D Canvas 上下文": "Could not create a 2D canvas context",
  "正在抽帧检测水印：${a}/${i}": "Sampling frames to detect the watermark: ${a}/${i}",
  "正在本地逐帧处理，页面保持打开即可。": "Processing frame by frame locally. Keep this page open.",
  "正在匹配水印候选，页面会保持响应...": "Matching watermark candidates. The page stays responsive...",
  "浏览器阻止了播放，请再点一次播放按钮。": "The browser blocked playback. Please click the play button again.",
  "检测完成，导出时会使用 AI 去水印。": "Detection complete. AI watermark removal will be used on export.",
  "检测置信度偏低，仍可尝试 AI 导出。": "Detection confidence is low, but you can still try the AI export.",
  "正在导出视频，已处理 ${R}${N}。": "Exporting video. Processed ${R}${N}.",
  "正在启用 WebGPU AI 去水印...": "Enabling WebGPU AI watermark removal...",
  "无法加载 AI 模型：${n.status}": "Could not load the AI model: ${n.status}",
  "视频已载入，点击导出即可使用 AI 去水印。": "Video loaded. Click export to use AI watermark removal.",
  "无法进入图片调试流程，请打开单图页后重新选择文件。":
    "Images are not supported on this page. Please use the Image tab.",
  "已停止处理，剩余队列已取消。已下载的文件不受影响。":
    "Stopped. The remaining queue was cancelled. Files already downloaded are not affected.",
  "自动检测水印位置并使用 AI 模型清理，无需手动调参。":
    "Automatically detects the watermark position and cleans it with an AI model, no manual tuning needed.",
  "视频水印检测置信度偏低，已停止导出。可打开低置信导出后重试。":
    "Watermark detection confidence is low, so the export was stopped. Turn on Allow low-confidence detection in Advanced settings and try again.",
  "请选择图片或视频文件。视频会在本页处理，图片会回到单图对比页。":
    "Please choose a video file. Images are handled in the Image tab.",
  "默认使用本地 AI 模型处理右下角 Gemini/Veo 水印。":
    "Uses a local AI model by default to remove the Gemini/Veo watermark in the bottom-right corner.",
  "当前浏览器不支持本地文件暂存，请直接打开目标调试页后重新选择文件。":
    "This browser does not support local file staging. Please choose the file again.",
  "正在加载 AI FDnCNN ONNX 模型，首次加载会稍慢...":
    "Loading the AI FDnCNN ONNX model. The first load is slower...",
  "缺少 96px Gemini alpha map，无法生成视频水印模板":
    "Missing the 96px Gemini alpha map, cannot build the video watermark template",
  "${f}，已处理 ${u.processedFrames} 帧。${g}": "${f}. Processed ${u.processedFrames} frames. ${g}",
  "当前浏览器缺少 WebCodecs，请使用新版 Chrome 或 Edge。":
    "This browser does not support WebCodecs. Please use a recent Chrome or Edge.",
  "批量处理完成：成功 ${e.done}/${e.total}，结果已自动下载。":
    "Batch finished: ${e.done}/${e.total} succeeded. Results were downloaded automatically.",
  "当前浏览器不支持 WebCodecs H.264/AVC 编码，请使用新版 Chrome 或 Edge。":
    "This browser does not support WebCodecs H.264/AVC encoding. Please use a recent Chrome or Edge.",
  "已应用迁移锚点复核预设：Canvas 足迹抛光、12Mbps、允许低置信。此预设用于人工复核，不是默认策略。":
    "Review preset applied: Canvas footprint polish, 12 Mbps, low confidence allowed. This preset is for manual review, not the default strategy.",
}

const byLengthDesc = (obj) => Object.entries(obj).sort((a, b) => b[0].length - a[0].length)
const FRAGMENT_LIST = byLengthDesc(FRAGMENTS)

function applyFragments(text) {
  let out = text
  for (const [zh, en] of FRAGMENT_LIST) out = out.split(zh).join(en)
  return out
}

// ---------------------------------------------------------------------------
// 3) HTML patch
// ---------------------------------------------------------------------------
let html = await readFile(pagePath, "utf8")
const blockRe = /<div class="internal-controls" hidden>[\s\S]*?<\/div>/
if (!blockRe.test(html) || !html.includes("</head>")) {
  console.error("Video page structure changed; cannot patch advanced controls.")
  process.exit(1)
}
html = html.replace(blockRe, () => ADVANCED_BLOCK).replace("</head>", () => `${ADVANCED_STYLE}</head>`)
html = applyFragments(html)
await writeFile(pagePath, html, "utf8")

const htmlLeft = (html.match(CJK) || []).length

// ---------------------------------------------------------------------------
// 4) JS patch (safe: syntax check, warna original JS rakhte hain)
// ---------------------------------------------------------------------------
const original = await readFile(jsPath, "utf8")
const STRING_RE = /"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`|'((?:[^'\\\n]|\\.)*)'/g
const ESCAPED_CJK = /\\u(?:[3-9][0-9a-fA-F]{3}|ff[0-9a-fA-F]{2})/

let changed = 0
const patched = original.replace(STRING_RE, (match, dq, bt, sq) => {
  const inner = dq ?? bt ?? sq
  if (!ESCAPED_CJK.test(inner)) return match
  const quote = dq !== undefined ? '"' : bt !== undefined ? "`" : "'"
  const decoded = inner.replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
  const english = LITERALS[decoded] ?? applyFragments(decoded)
  if (english.includes(quote) && !english.includes("\\" + quote)) return match // quote safety
  changed++
  return quote + english + quote
})

let jsOk = true
try {
  new vm.Script(patched) // sirf compile/syntax check, run nahi hota
} catch (err) {
  jsOk = false
  console.warn(`Translated JS failed syntax check (${err.message}); keeping original Chinese JS.`)
}
if (jsOk) await writeFile(jsPath, patched, "utf8")
const jsLeft = jsOk ? (patched.match(CJK) || []).length : -1

console.log(
  `Video engine copied to ${dest} | translated ${changed} JS strings | Chinese chars left: HTML=${htmlLeft}, JS=${jsLeft}`
)
