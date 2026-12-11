#!/usr/bin/env python3
"""
Personal Story Pixel MV 离线原生 1080p 渲染器（零 HTTP 端口依赖，100% 兼容沙盒）
用法：
  1. 快速导出关键帧样图进行视觉验收（强烈建议先跑这一步！）：
     python3 render_mv.py --stills-only --stills "3.5,18.0,45.0,96.0"
  2. 合成原曲音频并导出 1920x1080 30fps 成品 MP4（自动带末尾 3 秒音频淡出）：
     python3 render_mv.py --fps 30 --duration 100.0 --audio song.m4a --offset 0.0 --out MV_成品.mp4
"""

import argparse
import base64
import os
import re
import subprocess
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent


def build_bundled_html() -> str:
    """将模块化 JS 拼装为单页 HTML，避免离线渲染依赖本地 HTTP 端口（自动兼容 320x180 与 480x270 HD 引擎及多幕拆分）"""
    js_files = []
    if (ROOT / "engine_hd.js").exists() and not (ROOT / "engine.js").exists():
        js_files.append("engine_hd.js")
    else:
        js_files.append("engine.js")
    js_files.append("lrc.js")
    for opt in ["scene_kit.js", "sprites.js", "art_props.js"]:
        if (ROOT / opt).exists():
            js_files.append(opt)
    for act_file in sorted(ROOT.glob("scenes_act*.js")):
        js_files.append(act_file.name)
    if (ROOT / "scenes.js").exists():
        js_files.append("scenes.js")
    chunks = []
    for name in js_files:
        src = (ROOT / name).read_text(encoding="utf-8")
        src = re.sub(r"^\s*import\s+[\s\S]*?from\s+['\"][^'\"]+['\"];?\s*$", "", src, flags=re.M)
        src = re.sub(r"\bexport\s+(?=(const|let|var|function|class)\b)", "", src)
        chunks.append(f"// ===== {name} =====\n{src}")
    bundle_js = "\n\n".join(chunks)

    return f"""<!DOCTYPE html>
<html lang="zh-CN">
<head><meta charset="UTF-8"><style>
* {{ margin: 0; padding: 0; box-sizing: border-box; }}
html, body {{ width: 1920px; height: 1080px; overflow: hidden; background: #000; }}
canvas {{ width: 1920px; height: 1080px; display: block; image-rendering: pixelated; }}
</style></head>
<body>
<canvas id="display" width="1920" height="1080"></canvas>
<script>
{bundle_js}

const display = document.getElementById('display');
const dctx = display.getContext('2d');
dctx.imageSmoothingEnabled = false;
const pixCanvas = document.createElement('canvas');
pixCanvas.width = W;
pixCanvas.height = H;
const pctx = pixCanvas.getContext('2d');
const pb = new PixelBuffer(W, H);

window.renderAtTime = function(t) {{
  const ct = Math.max(0, Math.min(MV_DURATION, t));
  renderFrame(pb, ct);
  pctx.putImageData(pb.imgData, 0, 0);
  dctx.imageSmoothingEnabled = false;
  dctx.clearRect(0, 0, display.width, display.height);
  dctx.drawImage(pixCanvas, 0, 0, display.width, display.height);
  drawOverlay(dctx, ct);
}};
window.renderAtTime(0);
</script>
</body></html>"""


def main():
    parser = argparse.ArgumentParser(description="渲染 Personal Story 像素 MV 为原生 1080p MP4")
    parser.add_argument("--fps", type=int, default=30, help="帧率（默认 30）")
    parser.add_argument("--duration", type=float, default=100.0, help="总时长秒数")
    parser.add_argument("--audio", type=str, default=None, help="原曲音频路径（MP3/M4A/WAV）")
    parser.add_argument("--offset", type=float, default=0.0, help="音频起始偏移秒数")
    parser.add_argument("--out", type=str, default=None, help="输出 MP4 路径")
    parser.add_argument("--stills-only", action="store_true", help="仅导出关键帧 PNG 样图")
    parser.add_argument("--stills", type=str, default="3.5,20.0,50.0,95.0", help="逗号分隔的关键帧时间点秒数")
    args = parser.parse_args()

    out_path = Path(args.out) if args.out else (
        ROOT / ("pixel_mv_final.mp4" if args.audio else "pixel_mv_silent.mp4")
    )

    html = build_bundled_html()
    print("[INFO] 已拼装单页离线渲染包，启动 Headless Chrome...")

    with sync_playwright() as p:
        chrome_path = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
        launch_kwargs = {"headless": True}
        if os.path.exists(chrome_path):
            launch_kwargs["executable_path"] = chrome_path
        browser = p.chromium.launch(**launch_kwargs)
        page = browser.new_page(viewport={"width": 1920, "height": 1080}, device_scale_factor=1)
        page_errors = []
        page.on("pageerror", lambda err: page_errors.append(str(err)))
        page.set_content(html, wait_until="load")
        if page_errors:
            raise RuntimeError("前端脚本报错，请检查 JS 语法或重名声明：\n" + "\n".join(page_errors))
        page.wait_for_function("typeof window.renderAtTime === 'function'")
        page.evaluate("() => document.fonts.ready")

        if args.stills_only:
            stills_dir = ROOT / "preview_frames"
            stills_dir.mkdir(exist_ok=True)
            sample_times = [float(x.strip()) for x in args.stills.split(",") if x.strip()]
            for t in sample_times:
                b64 = page.evaluate('t => { window.renderAtTime(t); return display.toDataURL("image/png").slice(22); }', t)
                fname = stills_dir / f"frame_{t:05.1f}s.png"
                fname.write_bytes(base64.b64decode(b64))
                print(f"[STILL] 已保存 {fname.name}")
            browser.close()
            return

        total_frames = int(round(args.duration * args.fps))
        print(f"[INFO] 开始渲染 {total_frames} 帧 ({args.duration}s @ {args.fps}fps) -> {out_path.name}")

        cmd = [
            "ffmpeg", "-y",
            "-f", "image2pipe",
            "-vcodec", "png",
            "-framerate", str(args.fps),
            "-i", "-",
        ]
        if args.audio:
            cmd += [
                "-ss", str(max(0.0, args.offset)),
                "-t", str(args.duration),
                "-i", args.audio,
            ]
        cmd += [
            "-c:v", "libx264",
            "-preset", "medium",
            "-crf", "16",
            "-pix_fmt", "yuv420p",
            "-movflags", "+faststart",
        ]
        if args.audio:
            fade_st = max(0.0, args.duration - 3.0)
            cmd += ["-af", f"afade=t=out:st={fade_st:.2f}:d=3.0", "-c:a", "aac", "-b:a", "192k", "-shortest"]
        cmd.append(str(out_path))

        proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
        t0 = time.time()
        try:
            for idx in range(total_frames):
                cur_t = idx / args.fps
                b64 = page.evaluate('t => { window.renderAtTime(t); return display.toDataURL("image/png").slice(22); }', cur_t)
                proc.stdin.write(base64.b64decode(b64))
                if (idx + 1) % (args.fps * 15) == 0 or idx + 1 == total_frames:
                    elapsed = time.time() - t0
                    pct = (idx + 1) / total_frames * 100
                    print(f"[PROGRESS] {idx + 1}/{total_frames} ({pct:.1f}%) - 耗时 {elapsed:.1f}s")
        finally:
            if proc.stdin:
                proc.stdin.close()
            ret = proc.wait()
            browser.close()

        if ret != 0:
            raise RuntimeError(f"FFmpeg 退出码异常: {ret}")
        print(f"[DONE] 渲染完成：{out_path} ({out_path.stat().st_size / 1024 / 1024:.2f} MB)")


if __name__ == "__main__":
    main()
