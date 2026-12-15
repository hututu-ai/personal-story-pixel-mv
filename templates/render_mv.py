#!/usr/bin/env python3
"""
Personal Story Pixel MV Studio v4.0 — 离线原生 1080p 渲染器 / 质检拼图生成器 / 单文件离线预览器
用法：
  1. 1 秒生成零服务器、双击即看的离线预览播放器（含场景跳转与单帧保存）：
     python3 render_mv.py --build-preview
  2. 导出全场景静帧 PNG（用于 Phase 6 逐帧视觉自检）：
     python3 render_mv.py --stills-only --stills "2.5,7.5,12.5,18.2"
  3. 导出全场景高清质检拼图 Contact Sheet（自动按 SCENE_SHOTS 采样并标注秒数）：
     python3 render_mv.py --contact-sheet
  4. 合成原曲音频并导出 1920x1080 30fps 成品 MP4（自动检测 song_audio.m4a，带末尾 3 秒淡出）：
     python3 render_mv.py --fps 30 --duration 100.0 --audio song_audio.m4a --out MV_成品.mp4
"""

import argparse
import base64
import math
import os
import re
import subprocess
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent

CORE_LOAD_ORDER = [
    "core/engine.js",
    "core/atmosphere.js",
    "core/world.js",
    "core/characters.js",
    "core/cinema.js",
]


def collect_bundled_js() -> str:
    """将 v4.0 core/*.js、lrc.js、可选扩展库与多幕 scenes_act*.js 剥离 import/export 后按严格依赖顺序拼装"""
    js_files = []
    for rel in CORE_LOAD_ORDER:
        if (ROOT / rel).exists():
            js_files.append(rel)
    for opt in ["lrc.js", "art_props.js", "custom_sprites.js"]:
        if (ROOT / opt).exists():
            js_files.append(opt)
    for act_file in sorted(ROOT.glob("scenes_act*.js")):
        js_files.append(act_file.name)
    if (ROOT / "scenes.js").exists():
        js_files.append("scenes.js")
    if not js_files:
        raise RuntimeError(f"在 {ROOT} 未找到任何可打包的 JS 文件！")

    chunks = []
    for rel in js_files:
        src = (ROOT / rel).read_text(encoding="utf-8")
        src = re.sub(r"^\s*import\s+[\s\S]*?from\s+['\"][^'\"]+['\"];?\s*$", "", src, flags=re.M)
        src = re.sub(r"\bexport\s+(?=(const|let|var|function|class)\b)", "", src)
        chunks.append(f"// ===== {rel} =====\n{src}")
    return "\n\n".join(chunks)


RENDER_AT_TIME_JS = """
const display = document.getElementById('display');
const dctx = display.getContext('2d');
dctx.imageSmoothingEnabled = false;
const pixCanvas = document.createElement('canvas');
pixCanvas.width = W;
pixCanvas.height = H;
const pctx = pixCanvas.getContext('2d');
const pb = new PixelBuffer(W, H);

window.renderAtTime = function(t) {
  const ct = Math.max(0, Math.min(MV_DURATION, t));
  renderFrame(pb, ct);
  pctx.putImageData(pb.imgData, 0, 0);
  const fx = (typeof getCameraFX === 'function') ? getCameraFX(ct) : { scale: 1, dx: 0, dy: 0, flashAlpha: 0, barH: 0 };
  dctx.fillStyle = '#060812';
  dctx.fillRect(0, 0, display.width, display.height);
  dctx.save();
  dctx.translate(display.width / 2 + (fx.dx || 0), display.height / 2 + (fx.dy || 0));
  dctx.scale(fx.scale || 1, fx.scale || 1);
  dctx.imageSmoothingEnabled = false;
  dctx.drawImage(pixCanvas, -display.width / 2, -display.height / 2, display.width, display.height);
  dctx.restore();
  if (fx.barH > 0) {
    dctx.fillStyle = '#05060f';
    dctx.fillRect(0, 0, display.width, fx.barH);
    dctx.fillRect(0, display.height - fx.barH, display.width, fx.barH);
  }
  if (fx.flashAlpha > 0.01) {
    dctx.save(); dctx.globalAlpha = fx.flashAlpha; dctx.fillStyle = '#fff0c4';
    dctx.fillRect(0, 0, display.width, display.height); dctx.restore();
  }
  drawOverlay(dctx, ct, fx.barH || 0);
};
"""


def build_bundled_html() -> str:
    bundle_js = collect_bundled_js()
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
{RENDER_AT_TIME_JS}
window.renderAtTime(0);
</script>
</body></html>"""


def build_offline_player_html(title: str = "Personal Story Pixel MV · 离线双击预览版") -> str:
    bundle_js = collect_bundled_js()
    return f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{title}</title>
  <style>
    * {{ box-sizing: border-box; margin: 0; padding: 0; }}
    body {{
      background: #0b0e1c; color: #eef2fa;
      font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
      min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center;
      padding: 16px; gap: 12px;
    }}
    .stage {{ width: 100%; max-width: 1080px; aspect-ratio: 16/9; background: #000; border-radius: 12px; overflow: hidden; border: 1px solid #2a3359; box-shadow: 0 18px 50px rgba(0,0,0,0.45); }}
    canvas#display {{ width: 100%; height: 100%; display: block; image-rendering: pixelated; }}
    .controls {{ width: 100%; max-width: 1080px; background: #131830; border: 1px solid #2a3359; border-radius: 12px; padding: 12px 16px; display: flex; flex-direction: column; gap: 10px; }}
    .row {{ display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }}
    button, label.btn, select {{ background: #20294d; color: #eef2fa; border: 1px solid #394780; border-radius: 8px; padding: 7px 12px; font-size: 13px; cursor: pointer; }}
    button.primary {{ background: #6b46a8; border-color: #9b73e0; font-weight: 600; }}
    input[type="range"] {{ flex: 1; min-width: 180px; accent-color: #f2bc6d; }}
    input[type="file"] {{ display: none; }}
    .time {{ font-variant-numeric: tabular-nums; font-size: 13px; color: #d4dcf5; min-width: 120px; text-align: right; }}
    .hint {{ font-size: 12px; color: #9aa7cf; }}
  </style>
</head>
<body>
  <div class="stage"><canvas id="display" width="1920" height="1080"></canvas></div>
  <div class="controls">
    <div class="row">
      <button id="playBtn" class="primary">▶ 播放 / 暂停</button>
      <button id="resetBtn">↺ 重头</button>
      <select id="sceneJump"><option value="">📍 跳转场景...</option></select>
      <input id="scrubber" type="range" min="0" max="100" step="0.05" value="0" />
      <span class="time" id="timeText">00:00.0 (0.0s)</span>
    </div>
    <div class="row">
      <button id="saveFrameBtn">📸 保存当前画面 PNG</button>
      <label class="btn" for="audioFile">🎵 手动选择音频</label>
      <input id="audioFile" type="file" accept="audio/*" />
      <span class="hint">💡 拖动进度条看到想微调的画面，记下右侧秒数发给你的 AI 助手即可！</span>
    </div>
  </div>
  <audio id="userAudio" src="./song_audio.m4a" preload="auto"></audio>
  <script>
{bundle_js}
{RENDER_AT_TIME_JS}
    const scrubber = document.getElementById('scrubber');
    const sceneJump = document.getElementById('sceneJump');
    const playBtn = document.getElementById('playBtn');
    const resetBtn = document.getElementById('resetBtn');
    const saveFrameBtn = document.getElementById('saveFrameBtn');
    const timeText = document.getElementById('timeText');
    const userAudio = document.getElementById('userAudio');
    scrubber.max = String(MV_DURATION);

    if (typeof SCENE_SHOTS !== 'undefined' && Array.isArray(SCENE_SHOTS)) {{
      for (const s of SCENE_SHOTS) {{
        const opt = document.createElement('option');
        opt.value = String(((s.start + s.end) * 0.5).toFixed(1));
        opt.textContent = `${{s.start.toFixed(1)}}s · ${{s.label || 'Scene'}}`;
        sceneJump.appendChild(opt);
      }}
    }}

    let playing = false, curT = 0, lastTs = 0, hasAudio = true;
    const fmt = s => `${{String(Math.floor(s / 60)).padStart(2, '0')}}:${{(s % 60).toFixed(1).padStart(4, '0')}}`;
    function syncUI() {{
      scrubber.value = curT.toFixed(2);
      timeText.textContent = `${{fmt(curT)}} (${{curT.toFixed(1)}}s)`;
    }}
    function seekTo(sec) {{
      curT = Math.max(0, Math.min(MV_DURATION, sec));
      if (hasAudio) {{ try {{ userAudio.currentTime = curT; }} catch (_) {{}} }}
      window.renderAtTime(curT);
      syncUI();
    }}
    sceneJump.onchange = () => {{ if (sceneJump.value) seekTo(parseFloat(sceneJump.value)); }};
    userAudio.addEventListener('error', () => {{ hasAudio = false; }});
    document.getElementById('audioFile').addEventListener('change', e => {{
      const f = e.target.files?.[0]; if (!f) return;
      userAudio.src = URL.createObjectURL(f); hasAudio = true;
    }});
    playBtn.onclick = () => {{
      playing = !playing;
      playBtn.textContent = playing ? '⏸ 暂停' : '▶ 播放 / 暂停';
      if (playing) {{
        lastTs = performance.now();
        if (hasAudio) {{ try {{ userAudio.currentTime = curT; }} catch (_) {{}} userAudio.play().catch(() => {{}}); }}
        requestAnimationFrame(loop);
      }} else if (hasAudio) userAudio.pause();
    }};
    resetBtn.onclick = () => {{ if (playing) playBtn.click(); seekTo(0); }};
    scrubber.oninput = () => seekTo(parseFloat(scrubber.value));
    saveFrameBtn.onclick = () => {{
      const a = document.createElement('a');
      a.download = `mv_${{curT.toFixed(1)}}s.png`;
      a.href = display.toDataURL('image/png');
      a.click();
    }};
    function loop(now) {{
      if (!playing) return;
      curT = (hasAudio && !userAudio.paused) ? userAudio.currentTime : curT + (now - lastTs) / 1000;
      lastTs = now;
      if (curT >= MV_DURATION) {{ playing = false; playBtn.textContent = '▶ 播放 / 暂停'; curT = MV_DURATION; }}
      window.renderAtTime(curT);
      syncUI();
      if (playing) requestAnimationFrame(loop);
    }}
    seekTo(0);
  </script>
</body>
</html>"""


def render_contact_sheet(page, times, out_file: Path, cols: int = 2):
    """在浏览器离屏 Canvas 中直接拼出带时间戳与标签的高清质检 Contact Sheet PNG（零 Pillow 依赖！）"""
    cell_w, cell_h = 960, 540
    rows = math.ceil(len(times) / cols)
    b64 = page.evaluate("""({ times, cols, rows, cellW, cellH }) => {
      const sheet = document.createElement('canvas');
      sheet.width = cols * cellW;
      sheet.height = rows * cellH;
      const sctx = sheet.getContext('2d');
      sctx.fillStyle = '#070912';
      sctx.fillRect(0, 0, sheet.width, sheet.height);
      times.forEach((t, idx) => {
        window.renderAtTime(t);
        const cx = (idx % cols) * cellW;
        const cy = Math.floor(idx / cols) * cellH;
        sctx.imageSmoothingEnabled = false;
        sctx.drawImage(display, cx, cy, cellW, cellH);
        sctx.fillStyle = 'rgba(8, 11, 24, 0.82)';
        sctx.fillRect(cx + 12, cy + 12, 168, 30);
        sctx.strokeStyle = 'rgba(255, 224, 140, 0.65)';
        sctx.strokeRect(cx + 12, cy + 12, 168, 30);
        sctx.fillStyle = '#fff5d6';
        sctx.font = '700 16px monospace';
        sctx.textBaseline = 'middle';
        sctx.fillText(`#${String(idx + 1).padStart(2, '0')}  t = ${t.toFixed(1)}s`, cx + 22, cy + 27);
      });
      return sheet.toDataURL('image/png').slice(22);
    }""", {"times": times, "cols": cols, "rows": rows, "cellW": cell_w, "cellH": cell_h})
    out_file.write_bytes(base64.b64decode(b64))


def main():
    parser = argparse.ArgumentParser(description="Personal Story Pixel MV Studio v4.0 离线 1080p 渲染器")
    parser.add_argument("--fps", type=int, default=30, help="帧率（默认 30）")
    parser.add_argument("--duration", type=float, default=None, help="总时长秒数（默认读取 MV_DURATION）")
    parser.add_argument("--audio", type=str, default=None, help="原曲音频路径（默认自动检测同目录 song_audio.m4a）")
    parser.add_argument("--no-audio", action="store_true", help="导出无声纯画面 MP4")
    parser.add_argument("--offset", type=float, default=0.0, help="音频起始偏移秒数")
    parser.add_argument("--out", type=str, default=None, help="输出 MP4 路径")
    parser.add_argument("--build-preview", action="store_true", help="1 秒生成离线双击即看的 双击直接预览MV.html")
    parser.add_argument("--stills-only", action="store_true", help="导出关键帧 PNG 样图")
    parser.add_argument("--stills", type=str, default=None, help="逗号分隔的关键帧时间点秒数（留空则自动按 SCENE_SHOTS 中点采样）")
    parser.add_argument("--contact-sheet", action="store_true", help="导出高清质检拼图 preview_frames/qc_contact_sheet.png")
    parser.add_argument("--cols", type=int, default=2, help="Contact Sheet 每行列数（默认 2）")
    args = parser.parse_args()

    if args.build_preview:
        preview_out = ROOT / "双击直接预览MV.html"
        preview_out.write_text(build_offline_player_html(), encoding="utf-8")
        print(f"[DONE] 已生成离线双击预览播放器：{preview_out} ({preview_out.stat().st_size / 1024:.1f} KB)")
        return

    audio_path = None
    if not args.no_audio:
        if args.audio:
            audio_path = args.audio
        elif (ROOT / "song_audio.m4a").exists():
            audio_path = str(ROOT / "song_audio.m4a")

    out_path = Path(args.out) if args.out else (
        ROOT / ("pixel_mv_final.mp4" if audio_path else "pixel_mv_silent.mp4")
    )

    html = build_bundled_html()
    print("[INFO] 已拼装 v4.0 单页离线渲染包，启动 Headless Chrome...")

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
            raise RuntimeError("前端脚本报错，请检查 JS 语法或跨文件重名声明：\n" + "\n".join(page_errors))
        page.wait_for_function("typeof window.renderAtTime === 'function'")
        page.evaluate("() => document.fonts.ready")

        mv_dur = float(args.duration) if args.duration is not None else float(page.evaluate("() => MV_DURATION"))

        def resolve_sample_times():
            if args.stills:
                return [float(x.strip()) for x in args.stills.split(",") if x.strip()]
            auto = page.evaluate("""() => {
              if (typeof SCENE_SHOTS !== 'undefined' && Array.isArray(SCENE_SHOTS) && SCENE_SHOTS.length) {
                return SCENE_SHOTS.map(s => Number(((s.start + s.end) * 0.5).toFixed(2)));
              }
              return [MV_DURATION * 0.12, MV_DURATION * 0.37, MV_DURATION * 0.62, MV_DURATION * 0.88];
            }""")
            return [float(x) for x in auto]

        if args.stills_only or args.contact_sheet:
            stills_dir = ROOT / "preview_frames"
            stills_dir.mkdir(exist_ok=True)
            sample_times = resolve_sample_times()
            if args.stills_only:
                for t in sample_times:
                    b64 = page.evaluate('t => { window.renderAtTime(t); return display.toDataURL("image/png").slice(22); }', t)
                    fname = stills_dir / f"frame_{t:05.1f}s.png"
                    fname.write_bytes(base64.b64decode(b64))
                    print(f"[STILL] 已保存 {fname.name}")
            if args.contact_sheet:
                sheet_out = stills_dir / "qc_contact_sheet.png"
                render_contact_sheet(page, sample_times, sheet_out, cols=args.cols)
                print(f"[SHEET] 已生成质检拼图 {sheet_out} ({len(sample_times)} 帧)")
            browser.close()
            return

        total_frames = int(round(mv_dur * args.fps))
        print(f"[INFO] 开始渲染 {total_frames} 帧 ({mv_dur}s @ {args.fps}fps) -> {out_path.name}")

        cmd = [
            "ffmpeg", "-y",
            "-f", "image2pipe", "-vcodec", "png", "-framerate", str(args.fps), "-i", "-",
        ]
        if audio_path:
            cmd += ["-ss", str(max(0.0, args.offset)), "-t", str(mv_dur), "-i", audio_path]
        cmd += [
            "-c:v", "libx264", "-preset", "medium", "-crf", "16",
            "-pix_fmt", "yuv420p", "-movflags", "+faststart",
        ]
        if audio_path:
            fade_st = max(0.0, mv_dur - 3.0)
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
