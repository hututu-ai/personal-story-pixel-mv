// ============================================================================
// Personal Story Pixel MV Studio v4.0 — Cinema Camera, Letterbox, Bubbles & Pins
// Declarative getCameraFX composer · IMAX 2.35:1 -> 16:9 reveal · Pixel Bubbles
// Niwa Diorama Map-Pin Pills · Single-Line High-DPI Subtitle Overlay
// ============================================================================

import { clamp, lerp, smoothstep } from './engine.js';

// Declarative camera choreography composer:
// shots: [{ start, end, move: 'zoomIn'|'zoomOut'|'panLeft'|'panRight'|'driftUp'|'static', amount?: 0.06, barH?: 44, flash?: false, shake?: 0 }]
export function composeCameraFX(t, shots = [], opts = {}) {
  const { defaultBarH = 0, climaxTime = null, climaxFlash = 0.72, climaxShake = 10 } = opts;
  let scale = 1.0, dx = 0, dy = 0, barH = defaultBarH, flashAlpha = 0;

  for (const s of shots) {
    if (t >= s.start && t < s.end) {
      const p = clamp((t - s.start) / Math.max(0.001, s.end - s.start), 0, 1);
      const sp = smoothstep(p);
      const amt = s.amount ?? 0.055;
      if (s.move === 'zoomIn') scale = lerp(1.0, 1.0 + amt, sp);
      else if (s.move === 'zoomOut') scale = lerp(1.0 + amt, 1.0, sp);
      else if (s.move === 'panLeft') { scale = 1.0 + amt; dx = lerp(amt * 380, -amt * 380, sp); }
      else if (s.move === 'panRight') { scale = 1.0 + amt; dx = lerp(-amt * 380, amt * 380, sp); }
      else if (s.move === 'driftUp') { scale = 1.0 + amt; dy = lerp(amt * 200, -amt * 200, sp); }
      if (typeof s.barH === 'number') barH = s.barH;
      else if (Array.isArray(s.barH)) barH = Math.round(lerp(s.barH[0], s.barH[1], sp));
      if (s.flash && p < 0.25) flashAlpha = Math.max(flashAlpha, (1 - p / 0.25) * 0.55);
      if (s.shake && p < 0.35) {
        const decay = 1 - p / 0.35;
        dx += Math.sin(t * 70) * s.shake * decay;
        dy += Math.cos(t * 82) * s.shake * 0.7 * decay;
      }
      break;
    }
  }

  if (climaxTime !== null && t >= climaxTime && t < climaxTime + 0.65) {
    const dt = t - climaxTime;
    const decay = Math.exp(-dt * 6.5);
    flashAlpha = Math.max(flashAlpha, decay * climaxFlash);
    dx += Math.sin(dt * 95) * climaxShake * decay;
    dy += Math.cos(dt * 110) * climaxShake * 0.6 * decay;
  }

  return { scale, dx, dy, barH, flashAlpha };
}

export function drawOutlinedText(ctx, text, x, y, font, fill, stroke, lineWidth, alpha = 1) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = lineWidth;
  ctx.strokeStyle = stroke;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  ctx.restore();
}

// Niwa-style minimal translucent map-pin pill (10-11px crisp text + status dot, zero visual clutter!)
// Coordinates are in logical 960x540 space (inside drawOverlay's scale(2,2) context)
export function drawDioramaPin(ctx, x, y, label, dotHex = '#ffd470', alpha = 1) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = '600 11px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
  const tw = ctx.measureText(label).width;
  const pw = Math.round(tw + 22), ph = 20;
  const rx = Math.round(x - pw / 2), ry = Math.round(y - ph / 2);
  ctx.fillStyle = 'rgba(14, 18, 32, 0.78)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(rx, ry, pw, ph, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = dotHex;
  ctx.beginPath();
  ctx.arc(rx + 9, ry + ph / 2, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5f7ff';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, rx + 16, ry + ph / 2 + 0.5);
  ctx.restore();
}

// Restrained cream pixel-grid speech bubble (logical 960x540 space, explicit speaker tail!)
export function drawPixelBubble(ctx, opts = {}) {
  const { x, y, text, speaker = '', tailDir = 'left', accentHex = '#d98a4e', alpha = 1 } = opts;
  if (alpha <= 0.01 || !text) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = '600 14px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
  const tw = ctx.measureText(text).width;
  const bw = Math.max(96, Math.round(tw + 28)), bh = 32;
  const bx = Math.round(x - bw / 2), by = Math.round(y - bh / 2);

  // Drop shadow + pixel-aligned cream box
  ctx.fillStyle = 'rgba(20, 14, 30, 0.42)';
  ctx.fillRect(bx + 3, by + 3, bw, bh);
  ctx.fillStyle = '#2b1e36';
  ctx.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
  ctx.fillStyle = accentHex;
  ctx.fillRect(bx, by, bw, bh);
  ctx.fillStyle = '#fff9eb';
  ctx.fillRect(bx + 2, by + 2, bw - 4, bh - 4);

  // Speaker tail pointing explicitly toward left or right speaker
  const tx = tailDir === 'left' ? bx + 18 : bx + bw - 26;
  ctx.fillStyle = '#2b1e36';
  ctx.fillRect(tx - 1, by + bh, 10, 6);
  ctx.fillStyle = '#fff9eb';
  ctx.fillRect(tx + 1, by + bh - 2, 6, 5);

  if (speaker) {
    ctx.font = '700 11px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
    const sw = Math.round(ctx.measureText(speaker).width + 14);
    ctx.fillStyle = '#2b1e36';
    ctx.fillRect(bx + 6, by - 16, sw + 2, 16);
    ctx.fillStyle = accentHex;
    ctx.fillRect(bx + 7, by - 15, sw, 14);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(speaker, bx + 14, by - 8);
  }

  ctx.font = '600 14px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
  ctx.fillStyle = '#2b1e36';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, bx + bw / 2, by + bh / 2 + 0.5);
  ctx.restore();
}

// Unified single-line subtitle + title/closing card overlay (clears cinema letterbox automatically!)
export function drawSubtitleOverlay(dctx, t, cfg = {}) {
  const { titleCard, closingCard, lyrics = [], barH = 0, extraDraw = null } = cfg;
  dctx.save();
  dctx.scale(2, 2);
  const cw = 960, ch = 540;
  const logicalBar = barH / 2;

  if (extraDraw) extraDraw(dctx, t, cw, ch);

  if (titleCard && t >= titleCard.start && t <= titleCard.end) {
    const alpha = Math.min(
      smoothstep((t - titleCard.start) / 0.9),
      smoothstep((titleCard.end - t) / 0.9)
    );
    drawOutlinedText(dctx, titleCard.title, cw / 2, ch * 0.36,
      '700 44px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif', '#fffaf0', '#0c0f24', 7, alpha);
    if (titleCard.subtitle) {
      drawOutlinedText(dctx, titleCard.subtitle, cw / 2, ch * 0.47,
        '500 17px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif', '#e3e8ff', '#0c0f24', 4, alpha * 0.92);
    }
  }

  if (closingCard && t >= closingCard.start && t <= closingCard.end) {
    const alpha = Math.min(
      smoothstep((t - closingCard.start) / 0.8),
      smoothstep((closingCard.end - t) / 1.0)
    );
    drawOutlinedText(dctx, closingCard.title, cw / 2, ch * 0.11,
      '700 36px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif', '#fff9eb', '#2b1633', 6, alpha);
    if (closingCard.dedication) {
      drawOutlinedText(dctx, closingCard.dedication, cw / 2, ch * 0.20,
        '600 17px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif', '#ffe9d1', '#2b1633', 4, alpha * 0.95);
    }
  }

  for (let i = 0; i < lyrics.length; i++) {
    const line = lyrics[i];
    if (line.text && t >= line.start && t < line.end) {
      const a = Math.min(Math.min(1, (t - line.start) / 0.2), Math.min(1, (line.end - t) / 0.2));
      const subY = logicalBar > 12 ? (ch - logicalBar - 24) : (ch - 36);
      drawOutlinedText(dctx, line.text, cw / 2, subY,
        '600 23px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif', '#ffffff', '#090b1a', 6, a);
      break;
    }
  }
  dctx.restore();
}
