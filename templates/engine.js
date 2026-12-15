// 320x180 原生像素帧缓冲引擎（支持丝绒级 4x4 有序 Bayer 像素渐变 + 平滑半透明像素光效 + 电影级微暗角）

export const W = 320;
export const H = 180;

export const BAYER4 = [
  0,  8,  2, 10,
 12,  4, 14,  6,
  3, 11,  1,  9,
 15,  7, 13,  5,
];

export function hash2d(x, y) {
  let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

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

const _HEX_RGB_CACHE = new Map();
const _HEX_U32_CACHE = new Map();

export function hexToRgb(hex) {
  let v = _HEX_RGB_CACHE.get(hex);
  if (!v) {
    const n = parseInt(hex.slice(1), 16);
    v = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    _HEX_RGB_CACHE.set(hex, v);
  }
  return v;
}

export function rgbToU32(r, g, b, a = 255) {
  return ((a & 255) << 24) | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255);
}

export function hexToU32(hex) {
  if (typeof hex === 'number') return hex;
  let v = _HEX_U32_CACHE.get(hex);
  if (v === undefined) {
    const [r, g, b] = hexToRgb(hex);
    v = rgbToU32(r, g, b, 255);
    _HEX_U32_CACHE.set(hex, v);
  }
  return v;
}

export class PixelBuffer {
  constructor(w = W, h = H) {
    this.w = w;
    this.h = h;
    this.imgData = new ImageData(w, h);
    this.buf32 = new Uint32Array(this.imgData.data.buffer);
    this.bytes = this.imgData.data;
  }

  clear(hex = '#0b0e20') {
    this.buf32.fill(hexToU32(hex));
  }

  setPx(x, y, col) {
    const ix = x | 0;
    const iy = y | 0;
    if (ix < 0 || ix >= this.w || iy < 0 || iy >= this.h) return;
    this.buf32[iy * this.w + ix] = typeof col === 'number' ? col : hexToU32(col);
  }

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

  ditherPx(x, y, u32, density) {
    const ix = x | 0;
    const iy = y | 0;
    if (ix < 0 || ix >= this.w || iy < 0 || iy >= this.h) return;
    const threshold = (BAYER4[((iy & 3) << 2) | (ix & 3)] + 0.5) / 16;
    if (density > threshold) {
      this.buf32[iy * this.w + ix] = u32;
    }
  }

  rect(x, y, w, h, hex) {
    const u32 = typeof hex === 'number' ? hex : hexToU32(hex);
    const x0 = Math.max(0, Math.round(x));
    const y0 = Math.max(0, Math.round(y));
    const x1 = Math.min(this.w, Math.round(x + w));
    const y1 = Math.min(this.h, Math.round(y + h));
    for (let py = y0; py < y1; py++) {
      const row = py * this.w;
      for (let px = x0; px < x1; px++) {
        this.buf32[row + px] = u32;
      }
    }
  }

  blendRect(x, y, w, h, hex, alpha) {
    const [r, g, b] = typeof hex === 'string' ? hexToRgb(hex) : hex;
    const x0 = Math.max(0, Math.round(x));
    const y0 = Math.max(0, Math.round(y));
    const x1 = Math.min(this.w, Math.round(x + w));
    const y1 = Math.min(this.h, Math.round(y + h));
    for (let py = y0; py < y1; py++) {
      for (let px = x0; px < x1; px++) {
        this.blendPx(px, py, r, g, b, alpha);
      }
    }
  }

  // 丝绒级 4x4 有序 Bayer 像素抖动渐变天空（12 级细腻编织像素肌理，彻底告别硬条纹！）
  ditherSky(y0, y1, hexStops, levels = 12) {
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
      const colA = pal[idx];
      const colB = pal[Math.min(levels, idx + 1)];
      const row = py * this.w;
      const bRow = (py & 3) << 2;
      for (let px = 0; px < this.w; px++) {
        const thr = (BAYER4[bRow | (px & 3)] + 0.5) / 16;
        this.buf32[row + px] = frac > thr ? colB : colA;
      }
    }
  }

  // 区域内细腻 4x4 Bayer 像素渐变填充（用于墙面、路面、草地、沙滩、水面，彻底告别塑料纯色块！）
  ditherRect(x, y, w, h, hexTop, hexBot, steps = 5) {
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

  // 径向 4x4 有序 Bayer 像素渐变圆（还原古典钟面、发光明月、落日盘的瓷釉级过渡！）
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

  // 斜向 4x4 有序 Bayer 银河星云带（带底部柔和淡出 maxY，避免深紫星尘落入暖粉地平线！）
  ditherDiagonalBand(cx, cy, angleRad, halfWidth, hexColor, maxDensity = 0.58, maxY = 72) {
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

  // 柔和电影感边缘微暗角（统一全片手绘插画胶片氛围）
  applyFilmVignette(strength = 0.18) {
    if (strength <= 0) return;
    const hw = this.w * 0.5, hh = this.h * 0.5;
    for (let py = 0; py < this.h; py++) {
      const dy = (py - hh) / hh;
      const dy2 = dy * dy;
      const row = py * this.w;
      for (let px = 0; px < this.w; px++) {
        const dx = (px - hw) / hw;
        const d2 = dx * dx + dy2;
        if (d2 > 0.58) {
          const v = Math.min(1, (d2 - 0.58) / 1.42) * strength;
          const idx = (row + px) * 4;
          const inv = 1 - v;
          this.bytes[idx]     = (this.bytes[idx] * inv + 14 * v) | 0;
          this.bytes[idx + 1] = (this.bytes[idx + 1] * inv + 10 * v) | 0;
          this.bytes[idx + 2] = (this.bytes[idx + 2] * inv + 28 * v) | 0;
        }
      }
    }
  }

  circle(cx, cy, r, hex) {
    const u32 = typeof hex === 'number' ? hex : hexToU32(hex);
    const icx = Math.round(cx);
    const icy = Math.round(cy);
    const ir = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r2) {
          this.setPx(icx + dx, icy + dy, u32);
        }
      }
    }
  }

  circleOutline(cx, cy, r, hex, thickness = 1) {
    const u32 = typeof hex === 'number' ? hex : hexToU32(hex);
    const icx = Math.round(cx);
    const icy = Math.round(cy);
    const ir = Math.ceil(r + thickness);
    const halfT = Math.max(0.55, thickness * 0.55);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (Math.abs(d - r) <= halfT) {
          this.setPx(icx + dx, icy + dy, u32);
        }
      }
    }
  }

  // 平滑柔和半透明光晕
  softGlow(cx, cy, r, hex, maxAlpha = 0.38) {
    const [cr, cg, cb] = hexToRgb(hex);
    const icx = Math.round(cx);
    const icy = Math.round(cy);
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      const py = icy + dy;
      if (py < 0 || py >= this.h) continue;
      for (let dx = -ir; dx <= ir; dx++) {
        const px = icx + dx;
        if (px < 0 || px >= this.w) continue;
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const falloff = Math.pow(1 - d / r, 1.8);
          this.blendPx(px, py, cr, cg, cb, falloff * maxAlpha);
        }
      }
    }
  }

  // 平滑柔和光锥（路灯、车灯、放映光柱）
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

  // 斜向柔和光束
  softBeam(x0, y0, x1, y1, r0, r1, hex, maxAlpha = 0.22) {
    const [cr, cg, cb] = hexToRgb(hex);
    const minX = Math.max(0, Math.floor(Math.min(x0 - r0, x1 - r1)));
    const maxX = Math.min(this.w - 1, Math.ceil(Math.max(x0 + r0, x1 + r1)));
    const minY = Math.max(0, Math.floor(Math.min(y0 - r0, y1 - r1)));
    const maxY = Math.min(this.h - 1, Math.ceil(Math.max(y0 + r0, y1 + r1)));
    const vx = x1 - x0, vy = y1 - y0;
    const len2 = Math.max(1, vx * vx + vy * vy);

    for (let py = minY; py <= maxY; py++) {
      for (let px = minX; px <= maxX; px++) {
        const t = clamp(((px - x0) * vx + (py - y0) * vy) / len2, 0, 1);
        const cx = x0 + vx * t;
        const cy = y0 + vy * t;
        const rad = lerp(r0, r1, t);
        const d = Math.hypot(px - cx, py - cy);
        if (d < rad) {
          const a = (1 - d / rad) * (1 - t * 0.45) * maxAlpha;
          this.blendPx(px, py, cr, cg, cb, a);
        }
      }
    }
  }

  line(x0, y0, x1, y1, hex) {
    const u32 = typeof hex === 'number' ? hex : hexToU32(hex);
    let ix0 = Math.round(x0), iy0 = Math.round(y0);
    const ix1 = Math.round(x1), iy1 = Math.round(y1);
    const dx = Math.abs(ix1 - ix0);
    const dy = -Math.abs(iy1 - iy0);
    const sx = ix0 < ix1 ? 1 : -1;
    const sy = iy0 < iy1 ? 1 : -1;
    let err = dx + dy;
    while (true) {
      this.setPx(ix0, iy0, u32);
      if (ix0 === ix1 && iy0 === iy1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ix0 += sx; }
      if (e2 <= dx) { err += dx; iy0 += sy; }
    }
  }

  ellipse(cx, cy, rx, ry, hex) {
    const u32 = typeof hex === 'number' ? hex : hexToU32(hex);
    const irx = Math.ceil(rx), iry = Math.ceil(ry);
    const rx2 = rx * rx || 1, ry2 = ry * ry || 1;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -iry; dy <= iry; dy++) {
      for (let dx = -irx; dx <= irx; dx++) {
        if ((dx * dx) / rx2 + (dy * dy) / ry2 <= 1.0) {
          this.setPx(x0 + dx, y0 + dy, u32);
        }
      }
    }
  }

  ellipseOutline(cx, cy, rx, ry, hex) {
    const u32 = typeof hex === 'number' ? hex : hexToU32(hex);
    const steps = Math.max(16, Math.round((rx + ry) * 4));
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      this.setPx(Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), u32);
    }
  }

  drawSprite(rows, x, y, palette, opts = {}) {
    const { flipX = false, scale = 1 } = opts;
    const h = rows.length;
    const w = rows[0].length;
    const ix = Math.round(x);
    const iy = Math.round(y);
    for (let ry = 0; ry < h; ry++) {
      const row = rows[ry];
      for (let rx = 0; rx < w; rx++) {
        const ch = row[flipX ? w - 1 - rx : rx];
        if (ch === '.' || ch === ' ') continue;
        const col = palette[ch];
        if (!col) continue;
        const u32 = typeof col === 'number' ? col : hexToU32(col);
        for (let sy = 0; sy < scale; sy++) {
          for (let sx = 0; sx < scale; sx++) {
            this.setPx(ix + rx * scale + sx, iy + ry * scale + sy, u32);
          }
        }
      }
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
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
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

  shadePoly(pts, tintHex = '#385266', strength = 0.45) {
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
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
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

  // v3.1 叠加态暖光溢散（Additive / Screen Light Bleed）：保留木纹/砖纹清晰度，让灯笼与暖窗光线真实烘暖周围建筑墙面！
  applyAdditiveBloom(cx, cy, radius, hex, intensity = 0.50) {
    const [cr, cg, cb] = hexToRgb(hex);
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
        if (d >= 1) continue;
        const falloff = Math.pow(1 - d, 1.85) * intensity;
        const idx = (py * this.w + px) * 4;
        // Screen + Additive 混合：暗木越照越暖金，绝不发灰变脏！
        this.bytes[idx]     = Math.min(255, (this.bytes[idx] + cr * falloff * (1 - this.bytes[idx] / 512)) | 0);
        this.bytes[idx + 1] = Math.min(255, (this.bytes[idx + 1] + cg * falloff * (1 - this.bytes[idx + 1] / 512)) | 0);
        this.bytes[idx + 2] = Math.min(255, (this.bytes[idx + 2] + cb * falloff * (1 - this.bytes[idx + 2] / 512)) | 0);
        this.bytes[idx + 3] = 255;
      }
    }
  }

  // v3.1 真·像素缓冲区镜像水洼倒影（Planar Puddle Reflection + FBM 有机湿边 + 水平水波扰动 + 雨滴扩散涟漪！）
  // 用法：画完 Dry Base 建筑、灯笼、招牌与主角后，在雨夜地面或静湖区域直接调用即可自动倒映上方一切像素！
  applyPuddleReflection(cx, cy, rx, ry, reflectAxisY, t = 0, opts = {}) {
    const {
      tintHex = '#17233b',
      darken = 0.42,
      waveAmp = 1.2,
      waveFreq = 0.72,
      waveSpeed = 4.6,
      seed = 17,
      ripples = 4,
    } = opts;
    const snap = new Uint8ClampedArray(this.bytes);
    const [tr, tg, tb] = hexToRgb(tintHex);
    const x0 = Math.max(0, Math.floor(cx - rx - 6));
    const x1 = Math.min(this.w - 1, Math.ceil(cx + rx + 6));
    const y0 = Math.max(0, Math.floor(cy - ry - 4));
    const y1 = Math.min(this.h - 1, Math.ceil(cy + ry + 4));

    for (let py = y0; py <= y1; py++) {
      const waveDx = Math.round(Math.sin(py * waveFreq + t * waveSpeed) * waveAmp);
      const srcY = Math.round(2 * reflectAxisY - py);
      if (srcY < 0 || srcY >= this.h) continue;
      for (let px = x0; px <= x1; px++) {
        const nx = (px - cx) / Math.max(1, rx);
        const ny = (py - cy) / Math.max(1, ry);
        const lobe = 0.82 + 0.28 * fbm2d(px * 0.055, py * 0.12, seed, 2);
        const d = Math.hypot(nx, ny) / lobe;
        if (d > 1.08) continue;
        const idx = (py * this.w + px) * 4;
        if (d > 0.94) {
          // 湿润水洼暗石边沿 + 微弱冷蓝天光反光
          this.shadePx(px, py, '#0e172b', 0.45);
          if (ny < 0 && hash2d(px, py) > 0.65) this.blendPx(px, py, 130, 168, 210, 0.25);
          continue;
        }
        const sx = clamp(px + waveDx, 0, this.w - 1);
        const sIdx = (srcY * this.w + sx) * 4;
        const sr = snap[sIdx], sg = snap[sIdx + 1], sb = snap[sIdx + 2];
        // 高亮灯笼/暖窗像素在暗水洼中保持鲜明反射，暗部融入夜空深蓝水色！
        const luma = (sr * 0.299 + sg * 0.587 + sb * 0.114) / 255;
        const reflWeight = clamp(0.45 + luma * 0.52, 0.45, 0.96);
        const baseMix = darken * (1 - luma * 0.65);
        const r = (sr * (1 - baseMix) + tr * baseMix) | 0;
        const g = (sg * (1 - baseMix) + tg * baseMix) | 0;
        const b = (sb * (1 - baseMix) + tb * baseMix) | 0;
        this.bytes[idx]     = (this.bytes[idx] * (1 - reflWeight) + r * reflWeight) | 0;
        this.bytes[idx + 1] = (this.bytes[idx + 1] * (1 - reflWeight) + g * reflWeight) | 0;
        this.bytes[idx + 2] = (this.bytes[idx + 2] * (1 - reflWeight) + b * reflWeight) | 0;
        this.bytes[idx + 3] = 255;
      }
    }
    // 砸进水洼里打断倒影的扩散扁平椭圆涟漪圈
    for (let i = 0; i < ripples; i++) {
      const life = ((t * 0.85 + hash2d(i, seed + 31)) % 1);
      const rpx = cx + (hash2d(i, seed + 3) - 0.5) * rx * 1.25;
      const rpy = cy + (hash2d(i, seed + 9) - 0.5) * ry * 1.1;
      const rrx = 2 + life * 7;
      const rry = 0.8 + life * 2.2;
      const alpha = (1 - life) * 0.62;
      const steps = Math.max(12, Math.round(rrx * 5));
      for (let s = 0; s < steps; s++) {
        const ang = (s / steps) * Math.PI * 2;
        this.blendPx(Math.round(rpx + Math.cos(ang) * rrx), Math.round(rpy + Math.sin(ang) * rry), 185, 220, 255, alpha);
      }
    }
  }

  // v3.1 电影级多层物理斜雨（远景细暗慢 + 前景明快头亮尾淡斜雨丝 + 屋檐/地面溅射微水花！）
  drawCinematicRain(t, opts = {}) {
    const {
      count = 56,
      slant = -0.22,
      groundY = this.h - 24,
      roofY = null,
      colHex = '#b8d8f5',
      warmZones = [], // [{x, y, r}] 经过暖灯笼/窗前的雨丝自动染成微暖金！
    } = opts;
    const [cr, cg, cb] = hexToRgb(colHex);
    for (let i = 0; i < count; i++) {
      const isNear = i % 3 === 0;
      const speed = isNear ? 185 : 120;
      const len = isNear ? 11 : 6;
      const baseAlpha = isNear ? 0.52 : 0.26;
      const seedX = hash2d(i, 701) * (this.w + 40);
      const seedY = hash2d(i, 709) * this.h;
      const pyHead = ((seedY + t * speed) % (this.h + 16)) - 8;
      const pxHead = ((seedX + pyHead * slant) % this.w + this.w) % this.w;

      let r = cr, g = cg, b = cb;
      for (const z of warmZones) {
        if (Math.hypot(pxHead - z.x, pyHead - z.y) < z.r) { r = 255; g = 216; b = 158; break; }
      }
      for (let k = 0; k < len; k++) {
        const f = 1 - k / len; // 头亮尾淡！
        const sx = Math.round(pxHead - k * slant);
        const sy = Math.round(pyHead - k);
        this.blendPx(sx, sy, r, g, b, baseAlpha * f);
      }
    }
    // 地面与屋檐溅起的微水花火花（Splash Sparks）
    const splashCount = Math.max(6, (count / 6) | 0);
    for (let i = 0; i < splashCount; i++) {
      const ph = ((t * 3.4 + hash2d(i, 811) * 4) % 1);
      if (ph > 0.45) continue;
      const sx = Math.round(hash2d(i, 823) * (this.w - 8)) + 4;
      const sy = (roofY && i % 3 === 0) ? roofY : Math.round(groundY + hash2d(i, 829) * Math.max(4, this.h - groundY - 4));
      const spread = Math.round(1 + ph * 4);
      const a = (1 - ph / 0.45) * 0.65;
      this.blendPx(sx - spread, sy - 1, 200, 232, 255, a);
      this.blendPx(sx + spread, sy - 1, 200, 232, 255, a);
      this.blendPx(sx, sy - 2, 225, 245, 255, a * 0.8);
    }
  }

  // ===== v3.2 PixelCore Craft Primitives (Palette Snapping & Crisp Stepped God-Rays for 320×180) =====

  snapToPalette(paletteHexArr, opts = {}) {
    if (!paletteHexArr || paletteHexArr.length < 2) return;
    const { dither = 10, x0 = 0, y0 = 0, x1 = this.w, y1 = this.h } = opts;
    const pal = paletteHexArr.map(hex => {
      const [r, g, b] = hexToRgb(hex);
      return [r, g, b, rgbToU32(r, g, b, 255)];
    });
    const ax = Math.max(0, x0 | 0), ay = Math.max(0, y0 | 0);
    const bx = Math.min(this.w, x1 | 0), by = Math.min(this.h, y1 | 0);
    for (let py = ay; py < by; py++) {
      const bRow = (py & 3) << 2;
      const row = py * this.w;
      for (let px = ax; px < bx; px++) {
        const idx = (row + px) * 4;
        const bias = dither > 0 ? ((BAYER4[bRow | (px & 3)] / 16) - 0.5) * dither : 0;
        const r = clamp(this.bytes[idx] + bias, 0, 255);
        const g = clamp(this.bytes[idx + 1] + bias, 0, 255);
        const b = clamp(this.bytes[idx + 2] + bias, 0, 255);
        let best = pal[0][3], bestD = 1e9;
        for (let k = 0; k < pal.length; k++) {
          const dr = r - pal[k][0], dg = g - pal[k][1], db = b - pal[k][2];
          const dist = dr * dr * 0.30 + dg * dg * 0.59 + db * db * 0.11;
          if (dist < bestD) { bestD = dist; best = pal[k][3]; }
        }
        this.buf32[row + px] = best;
      }
    }
  }

  drawPixelGodRays(x0, y0, x1, y1, w0, w1, hex, strength = 0.28, quantSteps = 3) {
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
        if (q > 0) this.blendPx(px, py, r, g, b, q * strength);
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
}
