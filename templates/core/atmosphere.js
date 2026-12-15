// ============================================================================
// Personal Story Pixel MV Studio v4.0 — Physical Atmosphere & Pixel Sharpness
// Additive Bloom · Planar Puddle Reflection · Cinematic Rain · Pixel God-Rays
// Palette Snapping · Niwa Bayer Stippled Mist · Pixel Fire & Smoke · Lanterns
// ============================================================================

import { BAYER4, clamp, lerp, hash2d, fbm2d, hexToRgb, rgbToU32 } from './engine.js';

// Additive warm light bleed (keeps wood/brick texture sharp, never muddy gray!)
export function applyAdditiveBloom(pb, cx, cy, radius, hex, intensity = 0.50) {
  const [cr, cg, cb] = hexToRgb(hex);
  const icx = Math.round(cx), icy = Math.round(cy);
  const ir = Math.ceil(radius);
  const invR = 1 / Math.max(1, radius);
  for (let dy = -ir; dy <= ir; dy++) {
    const py = icy + dy;
    if (py < 0 || py >= pb.h) continue;
    for (let dx = -ir; dx <= ir; dx++) {
      const px = icx + dx;
      if (px < 0 || px >= pb.w) continue;
      const d = Math.hypot(dx, dy) * invR;
      if (d >= 1) continue;
      const falloff = Math.pow(1 - d, 1.85) * intensity;
      const idx = (py * pb.w + px) * 4;
      pb.bytes[idx]     = Math.min(255, (pb.bytes[idx] + cr * falloff * (1 - pb.bytes[idx] / 512)) | 0);
      pb.bytes[idx + 1] = Math.min(255, (pb.bytes[idx + 1] + cg * falloff * (1 - pb.bytes[idx + 1] / 512)) | 0);
      pb.bytes[idx + 2] = Math.min(255, (pb.bytes[idx + 2] + cb * falloff * (1 - pb.bytes[idx + 2] / 512)) | 0);
      pb.bytes[idx + 3] = 255;
    }
  }
}

// True pixel-buffer planar mirror puddle reflection + organic wet border + rain ripples
export function applyPuddleReflection(pb, cx, cy, rx, ry, reflectAxisY, t = 0, opts = {}) {
  const {
    tintHex = '#17233b',
    darken = 0.42,
    waveAmp = 1.6,
    waveFreq = 0.55,
    waveSpeed = 4.6,
    seed = 17,
    ripples = 5,
  } = opts;
  const snap = new Uint8ClampedArray(pb.bytes);
  const [tr, tg, tb] = hexToRgb(tintHex);
  const x0 = Math.max(0, Math.floor(cx - rx - 8));
  const x1 = Math.min(pb.w - 1, Math.ceil(cx + rx + 8));
  const y0 = Math.max(0, Math.floor(cy - ry - 6));
  const y1 = Math.min(pb.h - 1, Math.ceil(cy + ry + 6));

  for (let py = y0; py <= y1; py++) {
    const waveDx = Math.round(Math.sin(py * waveFreq + t * waveSpeed) * waveAmp);
    const srcY = Math.round(2 * reflectAxisY - py);
    if (srcY < 0 || srcY >= pb.h) continue;
    for (let px = x0; px <= x1; px++) {
      const nx = (px - cx) / Math.max(1, rx);
      const ny = (py - cy) / Math.max(1, ry);
      const lobe = 0.82 + 0.28 * fbm2d(px * 0.04, py * 0.09, seed, 2);
      const d = Math.hypot(nx, ny) / lobe;
      if (d > 1.08) continue;
      const idx = (py * pb.w + px) * 4;
      if (d > 0.94) {
        pb.shadePx(px, py, '#0e172b', 0.45);
        if (ny < 0 && hash2d(px, py) > 0.65) pb.blendPx(px, py, 130, 168, 210, 0.25);
        continue;
      }
      const sx = clamp(px + waveDx, 0, pb.w - 1);
      const sIdx = (srcY * pb.w + sx) * 4;
      const sr = snap[sIdx], sg = snap[sIdx + 1], sb = snap[sIdx + 2];
      const luma = (sr * 0.299 + sg * 0.587 + sb * 0.114) / 255;
      const reflWeight = clamp(0.45 + luma * 0.52, 0.45, 0.96);
      const baseMix = darken * (1 - luma * 0.65);
      const r = (sr * (1 - baseMix) + tr * baseMix) | 0;
      const g = (sg * (1 - baseMix) + tg * baseMix) | 0;
      const b = (sb * (1 - baseMix) + tb * baseMix) | 0;
      pb.bytes[idx]     = (pb.bytes[idx] * (1 - reflWeight) + r * reflWeight) | 0;
      pb.bytes[idx + 1] = (pb.bytes[idx + 1] * (1 - reflWeight) + g * reflWeight) | 0;
      pb.bytes[idx + 2] = (pb.bytes[idx + 2] * (1 - reflWeight) + b * reflWeight) | 0;
      pb.bytes[idx + 3] = 255;
    }
  }
  for (let i = 0; i < ripples; i++) {
    const life = (t * 0.85 + hash2d(i, seed + 31)) % 1;
    const rpx = cx + (hash2d(i, seed + 3) - 0.5) * rx * 1.25;
    const rpy = cy + (hash2d(i, seed + 9) - 0.5) * ry * 1.1;
    const rrx = 3 + life * 10;
    const rry = 1.0 + life * 3.0;
    const alpha = (1 - life) * 0.62;
    const steps = Math.max(16, Math.round(rrx * 5));
    for (let s = 0; s < steps; s++) {
      const ang = (s / steps) * Math.PI * 2;
      pb.blendPx(Math.round(rpx + Math.cos(ang) * rrx), Math.round(rpy + Math.sin(ang) * rry), 185, 220, 255, alpha);
    }
  }
}

// Multi-depth slanting rain + warm light tinting + roof/ground V-splashes
export function drawCinematicRain(pb, t, opts = {}) {
  const {
    count = 82,
    slant = -0.22,
    groundY = pb.h - 36,
    roofY = null,
    colHex = '#b8d8f5',
    warmZones = [],
  } = opts;
  const [cr, cg, cb] = hexToRgb(colHex);
  for (let i = 0; i < count; i++) {
    const isNear = i % 3 === 0;
    const speed = isNear ? 240 : 155;
    const len = isNear ? 15 : 8;
    const baseAlpha = isNear ? 0.52 : 0.26;
    const seedX = hash2d(i, 701) * (pb.w + 60);
    const seedY = hash2d(i, 709) * pb.h;
    const pyHead = ((seedY + t * speed) % (pb.h + 24)) - 12;
    const pxHead = ((seedX + pyHead * slant) % pb.w + pb.w) % pb.w;

    let r = cr, g = cg, b = cb;
    for (const z of warmZones) {
      if (Math.hypot(pxHead - z.x, pyHead - z.y) < z.r) { r = 255; g = 216; b = 158; break; }
    }
    for (let k = 0; k < len; k++) {
      const f = 1 - k / len;
      pb.blendPx(Math.round(pxHead - k * slant), Math.round(pyHead - k), r, g, b, baseAlpha * f);
    }
  }
  const splashCount = Math.max(8, (count / 6) | 0);
  for (let i = 0; i < splashCount; i++) {
    const ph = (t * 3.4 + hash2d(i, 811) * 4) % 1;
    if (ph > 0.45) continue;
    const sx = Math.round(hash2d(i, 823) * (pb.w - 12)) + 6;
    const sy = (roofY && i % 3 === 0) ? roofY : Math.round(groundY + hash2d(i, 829) * Math.max(6, pb.h - groundY - 6));
    const spread = Math.round(1 + ph * 5);
    const a = (1 - ph / 0.45) * 0.65;
    pb.blendPx(sx - spread, sy - 1, 200, 232, 255, a);
    pb.blendPx(sx + spread, sy - 1, 200, 232, 255, a);
    pb.blendPx(sx, sy - 2, 225, 245, 255, a * 0.8);
  }
}

// PixelCore stepped hard-edge diagonal god-rays (2-4 crisp bands, zero blurry gray haze)
export function drawPixelGodRays(pb, x0, y0, x1, y1, w0, w1, hex, strength = 0.28, quantSteps = 3) {
  const [r, g, b] = hexToRgb(hex);
  const dx = x1 - x0, dy = y1 - y0;
  const len = Math.max(1, Math.hypot(dx, dy));
  const ux = dx / len, uy = dy / len;
  const nx = -uy, ny = ux;
  const pad = Math.max(w0, w1) + 2;
  const minX = Math.max(0, Math.floor(Math.min(x0, x1) - pad));
  const maxX = Math.min(pb.w - 1, Math.ceil(Math.max(x0, x1) + pad));
  const minY = Math.max(0, Math.floor(Math.min(y0, y1) - pad));
  const maxY = Math.min(pb.h - 1, Math.ceil(Math.max(y0, y1) + pad));
  const steps = Math.max(2, quantSteps | 0);
  for (let py = minY; py <= maxY; py++) {
    for (let px = minX; px <= maxX; px++) {
      const vx = px - x0, vy = py - y0;
      const along = vx * ux + vy * uy;
      if (along < 0 || along > len) continue;
      const frac = along / len;
      const hw = lerp(w0, w1, frac) * 0.5;
      const side = Math.abs(vx * nx + vy * ny);
      if (side >= hw) continue;
      const raw = (1 - side / hw) * (1 - frac * 0.55);
      const q = Math.ceil(raw * steps) / steps;
      if (q > 0) pb.blendPx(px, py, r, g, b, q * strength);
    }
  }
}

// PixelCore Palette Snapping: lock rendered lighting back to a curated hue-shifted palette
export function snapToPalette(pb, paletteHexArr, opts = {}) {
  if (!paletteHexArr || paletteHexArr.length < 2) return;
  const { dither = 10, x0 = 0, y0 = 0, x1 = pb.w, y1 = pb.h } = opts;
  const pal = paletteHexArr.map(hex => {
    const [r, g, b] = hexToRgb(hex);
    return [r, g, b, rgbToU32(r, g, b, 255)];
  });
  const ax = Math.max(0, x0 | 0), ay = Math.max(0, y0 | 0);
  const bx = Math.min(pb.w, x1 | 0), by = Math.min(pb.h, y1 | 0);
  for (let py = ay; py < by; py++) {
    const bRow = (py & 3) << 2;
    const row = py * pb.w;
    for (let px = ax; px < bx; px++) {
      const idx = (row + px) * 4;
      const bias = dither > 0 ? ((BAYER4[bRow | (px & 3)] / 16) - 0.5) * dither : 0;
      const r = clamp(pb.bytes[idx] + bias, 0, 255);
      const g = clamp(pb.bytes[idx + 1] + bias, 0, 255);
      const b = clamp(pb.bytes[idx + 2] + bias, 0, 255);
      let best = pal[0][3], bestD = 1e9;
      for (let k = 0; k < pal.length; k++) {
        const dr = r - pal[k][0], dg = g - pal[k][1], db = b - pal[k][2];
        const dist = dr * dr * 0.30 + dg * dg * 0.59 + db * db * 0.11;
        if (dist < bestD) { bestD = dist; best = pal[k][3]; }
      }
      pb.buf32[row + px] = best;
    }
  }
}

// Niwa-style 4x4 Bayer halftone dot-screen mist / sunlit pollen / valley haze
export function drawStippledMistField(pb, cx, cy, rx, ry, hex = '#eef6ff', density = 0.45, t = 0) {
  const [r, g, b] = hexToRgb(hex);
  const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(pb.w - 1, Math.ceil(cx + rx));
  const y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(pb.h - 1, Math.ceil(cy + ry));
  const drift = Math.round(t * 6);
  for (let py = y0; py <= y1; py++) {
    const bRow = ((py + (drift >> 1)) & 3) << 2;
    for (let px = x0; px <= x1; px++) {
      const d = Math.hypot((px - cx) / Math.max(1, rx), (py - cy) / Math.max(1, ry));
      if (d >= 1) continue;
      const falloff = (1 - d) * density;
      const thr = (BAYER4[bRow | ((px - drift) & 3)] + 0.5) / 16;
      if (falloff > thr) pb.blendPx(px, py, r, g, b, 0.72);
    }
  }
}

// Niwa-style 3-tone pixel flame tongues + embers + wind-drifted Bayer stippled smoke
export function drawPixelFireAndSmoke(pb, cx, baseY, scale = 1.0, t = 0, opts = {}) {
  const { smoke = true, wind = 4 } = opts;
  const ix = Math.round(cx), iy = Math.round(baseY);
  if (smoke) {
    for (let s = 0; s < 5; s++) {
      const p = (t * 0.45 + s * 0.2) % 1;
      const sx = ix + Math.round(p * wind * 4 * scale + Math.sin(t * 2.5 + s) * 3);
      const sy = iy - Math.round((14 + p * 42) * scale);
      drawStippledMistField(pb, sx, sy, (7 + p * 10) * scale, (6 + p * 8) * scale, '#7d838c', (1 - p) * 0.65, t);
    }
  }
  applyAdditiveBloom(pb, ix, iy - Math.round(9 * scale), 26 * scale, '#ff8829', 0.42);
  for (let f = -1; f <= 1; f++) {
    const fx = ix + Math.round(f * 4.5 * scale + Math.sin(t * 10 + f * 2) * 1.6);
    const fh = Math.round((14 + (f === 0 ? 7 : 0) + Math.sin(t * 13 + f) * 3) * scale);
    const fw = Math.max(2, Math.round((5.5 - Math.abs(f)) * scale));
    pb.fillPoly([[fx - fw, iy], [fx + Math.round(wind * 0.4), iy - fh], [fx + fw, iy]], '#d93d1e');
    pb.fillPoly([[fx - Math.round(fw * 0.72), iy], [fx + Math.round(wind * 0.25), iy - Math.round(fh * 0.75)], [fx + Math.round(fw * 0.72), iy]], '#ff9a2e');
    pb.fillPoly([[fx - Math.round(fw * 0.42), iy], [fx, iy - Math.round(fh * 0.45)], [fx + Math.round(fw * 0.42), iy]], '#fff4a6');
  }
  for (let e = 0; e < 7; e++) {
    const p = (t * 0.85 + hash2d(e, 31)) % 1;
    const ex = ix + Math.round((hash2d(e, 37) - 0.5) * 16 * scale + p * wind * 2);
    const ey = iy - Math.round((8 + p * 34) * scale);
    pb.setPx(ex, ey, p < 0.5 ? '#fff2a6' : '#ff7a29');
  }
}

// Warm floating sky lantern (Kongming lantern) with additive halo
export function drawFloatingLantern(pb, cx, cy, scale = 1.0, t = 0) {
  const ix = Math.round(cx), iy = Math.round(cy);
  const pulse = 0.36 + 0.08 * Math.sin(t * 5 + cx * 0.1);
  applyAdditiveBloom(pb, ix, iy, 16 * scale, '#ff9d3b', pulse);
  const rx = Math.max(2, Math.round(3.5 * scale));
  const ry = Math.max(3, Math.round(4.8 * scale));
  pb.ellipse(ix, iy, rx, ry, '#e86f2c');
  pb.ellipse(ix, iy + Math.round(0.6 * scale), Math.max(1, rx - 1), Math.max(2, ry - 1), '#ffb84d');
  pb.rect(ix - Math.max(1, Math.round(1.2 * scale)), iy + Math.round(ry * 0.35), Math.max(2, Math.round(2.4 * scale)), Math.max(2, Math.round(2 * scale)), '#fff4c2');
}
