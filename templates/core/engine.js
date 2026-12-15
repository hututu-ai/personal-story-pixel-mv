// ============================================================================
// Personal Story Pixel MV Studio v4.0 — Unified Pixel Core Engine
// Default: 480x270 (4x exact integer upscale -> 1920x1080)
// Optional retro mode: set RESOLUTION_MODE = 'retro' (320x180, 6x -> 1080p)
// ============================================================================

export const RESOLUTION_MODE = 'hd'; // 'hd' (480x270, 4x) | 'retro' (320x180, 6x)
export const W = RESOLUTION_MODE === 'retro' ? 320 : 480;
export const H = RESOLUTION_MODE === 'retro' ? 180 : 270;
export const PIXEL_SCALE = 1920 / W;

export const BAYER4 = [
   0,  8,  2, 10,
  12,  4, 14,  6,
   3, 11,  1,  9,
  15,  7, 13,  5,
];

export function clamp(v, a, b) {
  return v < a ? a : v > b ? b : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function smoothstep(t) {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

export function hash2d(x, y) {
  let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

export function valueNoise1d(x, seed = 0) {
  const xi = Math.floor(x);
  const f = x - xi;
  const u = f * f * (3 - 2 * f);
  return lerp(hash2d(xi, seed), hash2d(xi + 1, seed), u);
}

export function fbm1d(x, seed = 0, octaves = 3) {
  let sum = 0, amp = 0.5, freq = 1, norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += valueNoise1d(x * freq, seed + i * 31) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return sum / norm;
}

export function valueNoise2d(x, y, seed = 0) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const fx = x - xi, fy = y - yi;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2d(xi + seed * 17, yi);
  const b = hash2d(xi + 1 + seed * 17, yi);
  const c = hash2d(xi + seed * 17, yi + 1);
  const d = hash2d(xi + 1 + seed * 17, yi + 1);
  return lerp(lerp(a, b, ux), lerp(c, d, ux), uy);
}

export function fbm2d(x, y, seed = 0, octaves = 3) {
  let sum = 0, amp = 0.5, freq = 1, norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += valueNoise2d(x * freq, y * freq, seed + i * 29) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.02;
  }
  return sum / norm;
}

const HEX_RGB_CACHE = new Map();
const HEX_U32_CACHE = new Map();

export function hexToRgb(hex) {
  let v = HEX_RGB_CACHE.get(hex);
  if (!v) {
    const n = parseInt(hex.slice(1), 16);
    v = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    HEX_RGB_CACHE.set(hex, v);
  }
  return v;
}

export function rgbToU32(r, g, b, a = 255) {
  return ((a & 255) << 24) | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255);
}

export function hexToU32(hex) {
  if (typeof hex === 'number') return hex;
  let v = HEX_U32_CACHE.get(hex);
  if (v === undefined) {
    const [r, g, b] = hexToRgb(hex);
    v = rgbToU32(r, g, b, 255);
    HEX_U32_CACHE.set(hex, v);
  }
  return v;
}

export function mixHex(hexA, hexB, t) {
  const a = hexToRgb(hexA), b = hexToRgb(hexB);
  const c = clamp(t, 0, 1);
  return rgbToU32(
    Math.round(a[0] + (b[0] - a[0]) * c),
    Math.round(a[1] + (b[1] - a[1]) * c),
    Math.round(a[2] + (b[2] - a[2]) * c),
    255
  );
}

export class PixelBuffer {
  constructor(w = W, h = H, transparent = false) {
    this.w = w;
    this.h = h;
    this.imgData = new ImageData(w, h);
    this.buf32 = new Uint32Array(this.imgData.data.buffer);
    this.bytes = this.imgData.data;
    if (transparent) this.buf32.fill(0);
  }

  clear(hex = '#0b0e20') {
    this.buf32.fill(hexToU32(hex));
  }

  clearTransparent() {
    this.buf32.fill(0);
  }

  setPx(x, y, col) {
    const ix = x | 0;
    const iy = y | 0;
    if (ix < 0 || ix >= this.w || iy < 0 || iy >= this.h) return;
    this.buf32[iy * this.w + ix] = typeof col === 'number' ? col : hexToU32(col);
  }

  getPxRgb(x, y) {
    const ix = clamp(x | 0, 0, this.w - 1);
    const iy = clamp(y | 0, 0, this.h - 1);
    const idx = (iy * this.w + ix) * 4;
    return [this.bytes[idx], this.bytes[idx + 1], this.bytes[idx + 2]];
  }

  blendPx(x, y, r, g, b, alpha) {
    const ix = x | 0;
    const iy = y | 0;
    if (ix < 0 || ix >= this.w || iy < 0 || iy >= this.h || alpha <= 0) return;
    if (alpha >= 1) {
      this.buf32[iy * this.w + ix] = rgbToU32(r, g, b, 255);
      return;
    }
    const idx = (iy * this.w + ix) * 4;
    const inv = 1 - alpha;
    this.bytes[idx]     = Math.min(255, (this.bytes[idx] * inv + r * alpha) | 0);
    this.bytes[idx + 1] = Math.min(255, (this.bytes[idx + 1] * inv + g * alpha) | 0);
    this.bytes[idx + 2] = Math.min(255, (this.bytes[idx + 2] * inv + b * alpha) | 0);
    this.bytes[idx + 3] = 255;
  }

  // Hue-shifted multiply shadow pixel (cool teal/mauve shadow, never muddy black)
  shadePx(x, y, tintHex, strength) {
    const ix = x | 0;
    const iy = y | 0;
    if (ix < 0 || ix >= this.w || iy < 0 || iy >= this.h || strength <= 0) return;
    const [tr, tg, tb] = hexToRgb(tintHex);
    const idx = (iy * this.w + ix) * 4;
    const r = this.bytes[idx], g = this.bytes[idx + 1], b = this.bytes[idx + 2];
    const s = clamp(strength, 0, 1);
    this.bytes[idx]     = (r * (1 - s) + ((r * tr) / 255) * s) | 0;
    this.bytes[idx + 1] = (g * (1 - s) + ((g * tg) / 255) * s) | 0;
    this.bytes[idx + 2] = (b * (1 - s) + ((b * tb) / 255) * s) | 0;
  }

  ditherPx(x, y, col, density) {
    const ix = x | 0;
    const iy = y | 0;
    if (ix < 0 || ix >= this.w || iy < 0 || iy >= this.h) return;
    const threshold = (BAYER4[((iy & 3) << 2) | (ix & 3)] + 0.5) / 16;
    if (density > threshold) {
      this.buf32[iy * this.w + ix] = typeof col === 'number' ? col : hexToU32(col);
    }
  }

  rect(x, y, w, h, hex) {
    const u32 = hexToU32(hex);
    const x0 = Math.max(0, Math.round(x));
    const y0 = Math.max(0, Math.round(y));
    const x1 = Math.min(this.w, Math.round(x + w));
    const y1 = Math.min(this.h, Math.round(y + h));
    for (let py = y0; py < y1; py++) {
      const row = py * this.w;
      for (let px = x0; px < x1; px++) this.buf32[row + px] = u32;
    }
  }

  blendRect(x, y, w, h, hex, alpha) {
    const [r, g, b] = typeof hex === 'string' ? hexToRgb(hex) : hex;
    const x0 = Math.max(0, Math.round(x));
    const y0 = Math.max(0, Math.round(y));
    const x1 = Math.min(this.w, Math.round(x + w));
    const y1 = Math.min(this.h, Math.round(y + h));
    for (let py = y0; py < y1; py++) {
      for (let px = x0; px < x1; px++) this.blendPx(px, py, r, g, b, alpha);
    }
  }

  line(x0, y0, x1, y1, hex) {
    const u32 = hexToU32(hex);
    let ix0 = Math.round(x0), iy0 = Math.round(y0);
    const ix1 = Math.round(x1), iy1 = Math.round(y1);
    const dx = Math.abs(ix1 - ix0), sx = ix0 < ix1 ? 1 : -1;
    const dy = -Math.abs(iy1 - iy0), sy = iy0 < iy1 ? 1 : -1;
    let err = dx + dy;
    while (true) {
      this.setPx(ix0, iy0, u32);
      if (ix0 === ix1 && iy0 === iy1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ix0 += sx; }
      if (e2 <= dx) { err += dx; iy0 += sy; }
    }
  }

  thickLine(x0, y0, x1, y1, r, hex) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const u32 = hexToU32(hex);
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      this.circle(lerp(x0, x1, f), lerp(y0, y1, f), r, u32);
    }
  }

  circle(cx, cy, r, hex) {
    const u32 = hexToU32(hex);
    const icx = Math.round(cx), icy = Math.round(cy);
    const ir = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ir; dy <= ir; dy++) {
      const py = icy + dy;
      if (py < 0 || py >= this.h) continue;
      const row = py * this.w;
      for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r2) {
          const px = icx + dx;
          if (px >= 0 && px < this.w) this.buf32[row + px] = u32;
        }
      }
    }
  }

  circleOutline(cx, cy, r, hex, thickness = 1) {
    const u32 = hexToU32(hex);
    const icx = Math.round(cx), icy = Math.round(cy);
    const ir = Math.ceil(r + thickness);
    const halfT = Math.max(0.55, thickness * 0.55);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        if (Math.abs(Math.hypot(dx, dy) - r) <= halfT) {
          this.setPx(icx + dx, icy + dy, u32);
        }
      }
    }
  }

  ellipse(cx, cy, rx, ry, hex) {
    const u32 = hexToU32(hex);
    const icx = Math.round(cx), icy = Math.round(cy);
    const irx = Math.ceil(rx), iry = Math.ceil(ry);
    const invRx2 = 1 / Math.max(0.25, rx * rx);
    const invRy2 = 1 / Math.max(0.25, ry * ry);
    for (let dy = -iry; dy <= iry; dy++) {
      const py = icy + dy;
      if (py < 0 || py >= this.h) continue;
      const row = py * this.w;
      const ny = dy * dy * invRy2;
      for (let dx = -irx; dx <= irx; dx++) {
        if (dx * dx * invRx2 + ny <= 1.0) {
          const px = icx + dx;
          if (px >= 0 && px < this.w) this.buf32[row + px] = u32;
        }
      }
    }
  }

  ellipseOutline(cx, cy, rx, ry, hex) {
    const u32 = hexToU32(hex);
    const steps = Math.max(16, Math.round((rx + ry) * 4));
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      this.setPx(Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), u32);
    }
  }

  castEllipseShadow(cx, cy, rx, ry, tintHex = '#334d63', strength = 0.45) {
    const icx = Math.round(cx), icy = Math.round(cy);
    const irx = Math.ceil(rx), iry = Math.ceil(ry);
    const invRx2 = 1 / Math.max(0.25, rx * rx);
    const invRy2 = 1 / Math.max(0.25, ry * ry);
    for (let dy = -iry; dy <= iry; dy++) {
      const py = icy + dy;
      if (py < 0 || py >= this.h) continue;
      const ny = dy * dy * invRy2;
      for (let dx = -irx; dx <= irx; dx++) {
        const d = dx * dx * invRx2 + ny;
        if (d <= 1.0) {
          const px = icx + dx;
          if (px >= 0 && px < this.w) {
            const edge = d > 0.72 ? (1 - d) / 0.28 : 1;
            this.shadePx(px, py, tintHex, strength * edge);
          }
        }
      }
    }
  }

  fillPoly(pts, hex) {
    if (pts.length < 3) return;
    const u32 = hexToU32(hex);
    let minY = this.h, maxY = 0;
    for (const [, y] of pts) {
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const y0 = Math.max(0, Math.floor(minY));
    const y1 = Math.min(this.h - 1, Math.ceil(maxY));
    const n = pts.length;
    for (let py = y0; py <= y1; py++) {
      const sy = py + 0.5;
      const xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const [xi, yi] = pts[i];
        const [xj, yj] = pts[j];
        if ((yi <= sy && yj > sy) || (yj <= sy && yi > sy)) {
          xs.push(xi + ((sy - yi) / (yj - yi)) * (xj - xi));
        }
      }
      xs.sort((a, b) => a - b);
      const row = py * this.w;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const ax = Math.max(0, Math.ceil(xs[k] - 0.5));
        const bx = Math.min(this.w - 1, Math.floor(xs[k + 1] - 0.5));
        for (let px = ax; px <= bx; px++) this.buf32[row + px] = u32;
      }
    }
  }

  // Note: vertices MUST remain ordered clockwise/counter-clockwise to avoid bowtie self-intersection
  shadePoly(pts, tintHex = '#385266', strength = 0.48) {
    if (pts.length < 3) return;
    let minY = this.h, maxY = 0;
    for (const [, y] of pts) {
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const y0 = Math.max(0, Math.floor(minY));
    const y1 = Math.min(this.h - 1, Math.ceil(maxY));
    const n = pts.length;
    for (let py = y0; py <= y1; py++) {
      const sy = py + 0.5;
      const xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const [xi, yi] = pts[i];
        const [xj, yj] = pts[j];
        if ((yi <= sy && yj > sy) || (yj <= sy && yi > sy)) {
          xs.push(xi + ((sy - yi) / (yj - yi)) * (xj - xi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const ax = Math.max(0, Math.ceil(xs[k] - 0.5));
        const bx = Math.min(this.w - 1, Math.floor(xs[k + 1] - 0.5));
        for (let px = ax; px <= bx; px++) this.shadePx(px, py, tintHex, strength);
      }
    }
  }

  // Full-width Bayer sky gradient ONLY. For bounded windows/screens, always use ditherRect()!
  ditherSky(y0, y1, hexStops, levels = 14) {
    const stops = hexStops.map(hexToRgb);
    const n = stops.length - 1;
    const startY = Math.max(0, y0 | 0);
    const endY = Math.min(this.h, y1 | 0);
    const span = Math.max(1, y1 - y0);
    const pal = new Uint32Array(levels + 1);
    for (let k = 0; k <= levels; k++) {
      const scaled = (k / levels) * n;
      const idx = Math.min(n - 1, Math.floor(scaled));
      const frac = scaled - idx;
      const a = stops[idx], b = stops[Math.min(n, idx + 1)];
      pal[k] = rgbToU32(
        Math.round(a[0] + (b[0] - a[0]) * frac),
        Math.round(a[1] + (b[1] - a[1]) * frac),
        Math.round(a[2] + (b[2] - a[2]) * frac),
        255
      );
    }
    for (let py = startY; py < endY; py++) {
      const u = clamp((py - y0) / span, 0, 0.99999) * levels;
      const idx = Math.floor(u);
      const frac = u - idx;
      const colA = pal[idx], colB = pal[Math.min(levels, idx + 1)];
      const row = py * this.w;
      const bRow = (py & 3) << 2;
      for (let px = 0; px < this.w; px++) {
        const thr = (BAYER4[bRow | (px & 3)] + 0.5) / 16;
        this.buf32[row + px] = frac > thr ? colB : colA;
      }
    }
  }

  ditherRect(x, y, w, h, hexTop, hexBot, steps = 6) {
    const a = hexToRgb(hexTop), b = hexToRgb(hexBot);
    const pal = new Uint32Array(steps + 1);
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      pal[k] = rgbToU32(
        Math.round(a[0] + (b[0] - a[0]) * f),
        Math.round(a[1] + (b[1] - a[1]) * f),
        Math.round(a[2] + (b[2] - a[2]) * f),
        255
      );
    }
    const x0 = Math.max(0, Math.round(x));
    const y0 = Math.max(0, Math.round(y));
    const x1 = Math.min(this.w, Math.round(x + w));
    const y1 = Math.min(this.h, Math.round(y + h));
    const span = Math.max(1, y1 - y0);
    for (let py = y0; py < y1; py++) {
      const u = clamp((py - y0) / span, 0, 0.99999) * steps;
      const idx = Math.floor(u);
      const frac = u - idx;
      const cA = pal[idx], cB = pal[Math.min(steps, idx + 1)];
      const row = py * this.w;
      const bRow = (py & 3) << 2;
      for (let px = x0; px < x1; px++) {
        const thr = (BAYER4[bRow | (px & 3)] + 0.5) / 16;
        this.buf32[row + px] = frac > thr ? cB : cA;
      }
    }
  }

  ditherCircle(cx, cy, r, hexInner, hexOuter, steps = 4) {
    const a = hexToRgb(hexInner), b = hexToRgb(hexOuter);
    const pal = new Uint32Array(steps + 1);
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      pal[k] = rgbToU32(
        Math.round(a[0] + (b[0] - a[0]) * f),
        Math.round(a[1] + (b[1] - a[1]) * f),
        Math.round(a[2] + (b[2] - a[2]) * f),
        255
      );
    }
    const icx = Math.round(cx), icy = Math.round(cy);
    const ir = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ir; dy <= ir; dy++) {
      const py = icy + dy;
      if (py < 0 || py >= this.h) continue;
      const bRow = (py & 3) << 2;
      const row = py * this.w;
      for (let dx = -ir; dx <= ir; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r2) continue;
        const px = icx + dx;
        if (px < 0 || px >= this.w) continue;
        const u = clamp(Math.sqrt(d2) / Math.max(1, r), 0, 0.99999) * steps;
        const idx = Math.floor(u);
        const frac = u - idx;
        const thr = (BAYER4[bRow | (px & 3)] + 0.5) / 16;
        this.buf32[row + px] = frac > thr ? pal[Math.min(steps, idx + 1)] : pal[idx];
      }
    }
  }

  ditherDiagonalBand(cx, cy, angleRad, halfWidth, hexColor, maxDensity = 0.58, maxY = Math.round(this.h * 0.45)) {
    const u32 = hexToU32(hexColor);
    const nx = -Math.sin(angleRad), ny = Math.cos(angleRad);
    const tx = Math.cos(angleRad), ty = Math.sin(angleRad);
    const yLimit = Math.min(this.h, maxY);
    for (let py = 0; py < yLimit; py++) {
      const yFade = py > yLimit - 24 ? clamp((yLimit - py) / 24, 0, 1) : 1;
      const bRow = (py & 3) << 2;
      const row = py * this.w;
      for (let px = 0; px < this.w; px++) {
        const dx = px - cx, dy = py - cy;
        const along = dx * tx + dy * ty;
        const wave = Math.sin(along * 0.032) * 10 + Math.cos(along * 0.07) * 4;
        const dist = Math.abs(dx * nx + dy * ny - wave);
        if (dist >= halfWidth) continue;
        const dens = Math.pow(1 - dist / halfWidth, 1.45) * maxDensity * yFade;
        const thr = (BAYER4[bRow | (px & 3)] + 0.5) / 16;
        if (dens > thr) this.buf32[row + px] = u32;
      }
    }
  }

  softGlow(cx, cy, radius, hex, maxAlpha = 0.35) {
    const [r, g, b] = hexToRgb(hex);
    const icx = Math.round(cx), icy = Math.round(cy);
    const ir = Math.ceil(radius);
    const invR = 1 / Math.max(1, radius);
    for (let dy = -ir; dy <= ir; dy++) {
      const py = icy + dy;
      if (py < 0 || py >= this.h) continue;
      for (let dx = -ir; dx <= ir; dx++) {
        const px = icx + dx;
        if (px < 0 || px >= this.w) continue;
        const d = Math.hypot(dx, dy) * invR;
        if (d < 1) {
          this.blendPx(px, py, r, g, b, (1 - d) * (1 - d) * maxAlpha);
        }
      }
    }
  }

  softCone(topX, topY, botY, topHalfW, botHalfW, hex, maxAlpha = 0.24) {
    const [cr, cg, cb] = hexToRgb(hex);
    const y0 = Math.max(0, Math.round(topY));
    const y1 = Math.min(this.h, Math.round(botY));
    const span = Math.max(1, botY - topY);
    for (let py = y0; py < y1; py++) {
      const f = clamp((py - topY) / span, 0, 1);
      const hw = lerp(topHalfW, botHalfW, f);
      const x0 = Math.max(0, Math.floor(topX - hw));
      const x1 = Math.min(this.w - 1, Math.ceil(topX + hw));
      for (let px = x0; px <= x1; px++) {
        const edge = Math.max(0, 1 - Math.abs(px - topX) / Math.max(1, hw));
        if (edge <= 0) continue;
        const a = (1 - f * 0.65) * Math.pow(edge, 0.85) * maxAlpha;
        this.blendPx(px, py, cr, cg, cb, a);
      }
    }
  }

  softBeam(x0, y0, x1, y1, w0, w1, hex, maxAlpha = 0.16) {
    const [r, g, b] = hexToRgb(hex);
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.hypot(dx, dy));
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;
    const pad = Math.max(w0, w1) + 2;
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - pad));
    const maxX = Math.min(this.w - 1, Math.ceil(Math.max(x0, x1) + pad));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - pad));
    const maxY = Math.min(this.h - 1, Math.ceil(Math.max(y0, y1) + pad));
    for (let py = minY; py <= maxY; py++) {
      for (let px = minX; px <= maxX; px++) {
        const vx = px - x0, vy = py - y0;
        const along = vx * ux + vy * uy;
        if (along < 0 || along > len) continue;
        const frac = along / len;
        const hw = lerp(w0, w1, frac) * 0.5;
        const side = Math.abs(vx * nx + vy * ny);
        if (side >= hw) continue;
        const a = Math.pow(Math.max(0, 1 - side / hw), 1.5) * (1 - frac * 0.65) * maxAlpha;
        this.blendPx(px, py, r, g, b, a);
      }
    }
  }

  drawSprite(rows, x, y, palette, opts = {}) {
    const { flipX = false, scale = 1 } = opts;
    const h = rows.length;
    const w = rows[0].length;
    const ix = Math.round(x), iy = Math.round(y);
    for (let ry = 0; ry < h; ry++) {
      const row = rows[ry];
      for (let rx = 0; rx < w; rx++) {
        const ch = row[flipX ? w - 1 - rx : rx];
        if (ch === '.' || ch === ' ') continue;
        const col = palette[ch];
        if (!col) continue;
        const u32 = hexToU32(col);
        for (let sy = 0; sy < scale; sy++) {
          for (let sx = 0; sx < scale; sx++) {
            this.setPx(ix + rx * scale + sx, iy + ry * scale + sy, u32);
          }
        }
      }
    }
  }

  // Nearest-neighbor integer blit from a transparent mini PixelBuffer (guarantees 100% consistent character close-ups!)
  blitScaled(srcPb, dstX, dstY, intScale = 2) {
    const s = Math.max(1, intScale | 0);
    const ox = Math.round(dstX), oy = Math.round(dstY);
    for (let sy = 0; sy < srcPb.h; sy++) {
      const sRow = sy * srcPb.w;
      for (let sx = 0; sx < srcPb.w; sx++) {
        const u32 = srcPb.buf32[sRow + sx];
        if ((u32 >>> 24) === 0) continue;
        for (let dy = 0; dy < s; dy++) {
          for (let dx = 0; dx < s; dx++) {
            this.setPx(ox + sx * s + dx, oy + sy * s + dy, u32);
          }
        }
      }
    }
  }

  applyDissolveMask(progress, hex = '#0a0d1c') {
    if (progress <= 0) return;
    const [r, g, b] = hexToRgb(hex);
    if (progress >= 1) {
      this.buf32.fill(rgbToU32(r, g, b, 255));
      return;
    }
    const inv = 1 - progress;
    const len = this.w * this.h * 4;
    for (let i = 0; i < len; i += 4) {
      this.bytes[i]     = (this.bytes[i] * inv + r * progress) | 0;
      this.bytes[i + 1] = (this.bytes[i + 1] * inv + g * progress) | 0;
      this.bytes[i + 2] = (this.bytes[i + 2] * inv + b * progress) | 0;
    }
  }

  applyFilmVignette(strength = 0.16) {
    if (strength <= 0) return;
    const hw = this.w * 0.5, hh = this.h * 0.5;
    for (let py = 0; py < this.h; py++) {
      const dy = (py - hh) / hh;
      const dy2 = dy * dy;
      const row = py * this.w;
      for (let px = 0; px < this.w; px++) {
        const dx = (px - hw) / hw;
        const d2 = dx * dx + dy2;
        if (d2 > 0.62) {
          const v = Math.min(1, (d2 - 0.62) / 1.38) * strength;
          const idx = (row + px) * 4;
          const inv = 1 - v;
          this.bytes[idx]     = (this.bytes[idx] * inv + 16 * v) | 0;
          this.bytes[idx + 1] = (this.bytes[idx + 1] * inv + 12 * v) | 0;
          this.bytes[idx + 2] = (this.bytes[idx + 2] * inv + 28 * v) | 0;
        }
      }
    }
  }
}
