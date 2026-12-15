// ============================================================================
// 480x270 丰满手绘级原生像素引擎（4× 整数无损放大至 1920x1080）
// 融合 3 大顶尖像素参考心法：
//   1. 2.5D 斜向空间透视 + 统一方向实感长投影（多边形光栅 & 倾斜投影）
//   2. 色相偏移（Hue Shifting）暖亮面 × 冷暗面塑形 + 有机 FBM 地形曲线
//   3. 4 阶雕塑感分层树冠 + 零空白地面微纹理（鹅卵石/木板拼缝/草簇/野花）
//   4. 4 层景深架构（远景山海 → 中景光影带 → 主角与道具 → 前景暗剪影框景）
// ============================================================================

export const W = 480;
export const H = 270;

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

  // 色相偏移柔和正片叠底阴影像素（让阴影自然带上冷青/暮紫，绝不发黑发脏！）
  shadePx(x, y, tintHex, strength) {
    const ix = x | 0;
    const iy = y | 0;
    if (ix < 0 || ix >= this.w || iy < 0 || iy >= this.h || strength <= 0) return;
    const [tr, tg, tb] = hexToRgb(tintHex);
    const idx = (iy * this.w + ix) * 4;
    const r = this.bytes[idx], g = this.bytes[idx + 1], b = this.bytes[idx + 2];
    const mr = (r * tr) / 255;
    const mg = (g * tg) / 255;
    const mb = (b * tb) / 255;
    const s = clamp(strength, 0, 1);
    this.bytes[idx]     = (r * (1 - s) + mr * s) | 0;
    this.bytes[idx + 1] = (g * (1 - s) + mg * s) | 0;
    this.bytes[idx + 2] = (b * (1 - s) + mb * s) | 0;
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

  // 色相偏移正片叠底椭圆投影（统一阳光方向投射在草地/沙滩/木栈道上！）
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

  // 扫描线实心多边形填充（2.5D 斜向栈道、山体受光面/背光面、屋顶坡面、道路必备！）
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

  // 色相偏移多边形长投影（建筑、栏杆、晾衣架、风马旗、人物的斜向实感长影！）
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

  // v3.1 叠加态暖光溢散（Additive / Screen Light Bleed）：保留木纹/砖纹清晰度，让灯笼与暖窗光线真实烘暖周围建筑！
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
        this.bytes[idx]     = Math.min(255, (this.bytes[idx] + cr * falloff * (1 - this.bytes[idx] / 512)) | 0);
        this.bytes[idx + 1] = Math.min(255, (this.bytes[idx + 1] + cg * falloff * (1 - this.bytes[idx + 1] / 512)) | 0);
        this.bytes[idx + 2] = Math.min(255, (this.bytes[idx + 2] + cb * falloff * (1 - this.bytes[idx + 2] / 512)) | 0);
        this.bytes[idx + 3] = 255;
      }
    }
  }

  // v3.1 真·像素缓冲区镜像水洼倒影（Planar Puddle Reflection + FBM 有机湿边 + 水平水波扰动 + 雨滴扩散涟漪！）
  applyPuddleReflection(cx, cy, rx, ry, reflectAxisY, t = 0, opts = {}) {
    const {
      tintHex = '#17233b',
      darken = 0.42,
      waveAmp = 1.6,
      waveFreq = 0.55,
      waveSpeed = 4.6,
      seed = 17,
      ripples = 5,
    } = opts;
    const snap = new Uint8ClampedArray(this.bytes);
    const [tr, tg, tb] = hexToRgb(tintHex);
    const x0 = Math.max(0, Math.floor(cx - rx - 8));
    const x1 = Math.min(this.w - 1, Math.ceil(cx + rx + 8));
    const y0 = Math.max(0, Math.floor(cy - ry - 6));
    const y1 = Math.min(this.h - 1, Math.ceil(cy + ry + 6));

    for (let py = y0; py <= y1; py++) {
      const waveDx = Math.round(Math.sin(py * waveFreq + t * waveSpeed) * waveAmp);
      const srcY = Math.round(2 * reflectAxisY - py);
      if (srcY < 0 || srcY >= this.h) continue;
      for (let px = x0; px <= x1; px++) {
        const nx = (px - cx) / Math.max(1, rx);
        const ny = (py - cy) / Math.max(1, ry);
        const lobe = 0.82 + 0.28 * fbm2d(px * 0.04, py * 0.09, seed, 2);
        const d = Math.hypot(nx, ny) / lobe;
        if (d > 1.08) continue;
        const idx = (py * this.w + px) * 4;
        if (d > 0.94) {
          this.shadePx(px, py, '#0e172b', 0.45);
          if (ny < 0 && hash2d(px, py) > 0.65) this.blendPx(px, py, 130, 168, 210, 0.25);
          continue;
        }
        const sx = clamp(px + waveDx, 0, this.w - 1);
        const sIdx = (srcY * this.w + sx) * 4;
        const sr = snap[sIdx], sg = snap[sIdx + 1], sb = snap[sIdx + 2];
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
    for (let i = 0; i < ripples; i++) {
      const life = ((t * 0.85 + hash2d(i, seed + 31)) % 1);
      const rpx = cx + (hash2d(i, seed + 3) - 0.5) * rx * 1.25;
      const rpy = cy + (hash2d(i, seed + 9) - 0.5) * ry * 1.1;
      const rrx = 3 + life * 10;
      const rry = 1.0 + life * 3.0;
      const alpha = (1 - life) * 0.62;
      const steps = Math.max(16, Math.round(rrx * 5));
      for (let s = 0; s < steps; s++) {
        const ang = (s / steps) * Math.PI * 2;
        this.blendPx(Math.round(rpx + Math.cos(ang) * rrx), Math.round(rpy + Math.sin(ang) * rry), 185, 220, 255, alpha);
      }
    }
  }

  // v3.1 电影级多层物理斜雨（远景细暗慢 + 前景明快头亮尾淡斜雨丝 + 屋檐/地面溅射微水花！）
  drawCinematicRain(t, opts = {}) {
    const {
      count = 82,
      slant = -0.22,
      groundY = this.h - 36,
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
      const seedX = hash2d(i, 701) * (this.w + 60);
      const seedY = hash2d(i, 709) * this.h;
      const pyHead = ((seedY + t * speed) % (this.h + 24)) - 12;
      const pxHead = ((seedX + pyHead * slant) % this.w + this.w) % this.w;

      let r = cr, g = cg, b = cb;
      for (const z of warmZones) {
        if (Math.hypot(pxHead - z.x, pyHead - z.y) < z.r) { r = 255; g = 216; b = 158; break; }
      }
      for (let k = 0; k < len; k++) {
        const f = 1 - k / len;
        const sx = Math.round(pxHead - k * slant);
        const sy = Math.round(pyHead - k);
        this.blendPx(sx, sy, r, g, b, baseAlpha * f);
      }
    }
    const splashCount = Math.max(8, (count / 6) | 0);
    for (let i = 0; i < splashCount; i++) {
      const ph = ((t * 3.4 + hash2d(i, 811) * 4) % 1);
      if (ph > 0.45) continue;
      const sx = Math.round(hash2d(i, 823) * (this.w - 12)) + 6;
      const sy = (roofY && i % 3 === 0) ? roofY : Math.round(groundY + hash2d(i, 829) * Math.max(6, this.h - groundY - 6));
      const spread = Math.round(1 + ph * 5);
      const a = (1 - ph / 0.45) * 0.65;
      this.blendPx(sx - spread, sy - 1, 200, 232, 255, a);
      this.blendPx(sx + spread, sy - 1, 200, 232, 255, a);
      this.blendPx(sx, sy - 2, 225, 245, 255, a * 0.8);
    }
  }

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
          const a = (1 - d) * (1 - d) * maxAlpha;
          this.blendPx(px, py, r, g, b, a);
        }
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
        const a = Math.pow(1 - side / hw, 1.5) * (1 - frac * 0.65) * maxAlpha;
        this.blendPx(px, py, r, g, b, a);
      }
    }
  }

  applyFilmVignette(strength = 0.15) {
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

  // ===== v3.2 PixelCore Craft Primitives (Palette Snapping · Stepped God-Rays · Faceted Normals · Winding Stream · Plane-6 Framing) =====

  // 1) Palette Snapping: 将动态光影/光束/雾效后处理硬锁定回精选复古色板（保留光影体积，彻底告别平滑渐变“AI糊感”！）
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

  // 2) Crisp Palette-Stepped Pixel God-Rays（硬阶像素斜射丁达尔光束，绝不模糊发灰！）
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

  // 3) Faceted Directional-Normal Mountain Range（左受暖阳奶油面 × 右入冷蓝阴影面 × 水平云雾腰带！）
  drawFacetedMountainRange(baseY, peaks, opts = {}) {
    const {
      litHex = '#f5ecd2', midHex = '#9cb4cc', shadowHex = '#597499', deepHex = '#3b5278',
      mistHex = '#edf4fc', mistY = null, mistH = 4,
    } = opts;
    for (const pk of peaks) {
      const [px, py, lw, rw] = pk;
      const ridgeX = px + Math.round((rw - lw) * 0.08);
      // Left sunlit rock/snow facet (Surface Normal facing key light)
      this.fillPoly([[px - lw, baseY], [px, py], [ridgeX, baseY]], litHex);
      // Sub-facet midtone ridge crease on sunlit slope
      this.fillPoly([[px - Math.round(lw * 0.38), baseY], [px, py], [ridgeX, baseY]], midHex);
      // Right shadow facet (cool hue-shifted shadow normal!)
      this.fillPoly([[px, py], [px + rw, baseY], [ridgeX, baseY]], shadowHex);
      this.fillPoly([[px, py], [px + Math.round(rw * 0.52), baseY], [ridgeX, baseY]], deepHex);
    }
    if (mistY !== null) {
      for (let x = 0; x < this.w; x++) {
        const w = Math.sin(x * 0.04) * 1.6;
        const mh = Math.max(1, Math.round(mistH + Math.cos(x * 0.025) * 1.4));
        this.blendRect(x, Math.round(mistY + w), 1, mh, mistHex, 0.72);
      }
    }
  }

  // 4) 2.5D S-Curve Winding Stream（近大远小 S 形蜿蜒溪流 + 流动白沫纹 + 暗苔藓河岸！）
  drawWindingStream(pts, startW, endW, t = 0, opts = {}) {
    const { waterDeep = '#2e8ca6', waterMid = '#58bfd1', foamHex = '#eef9ff', bankHex = '#234a40' } = opts;
    const segs = 44;
    for (let i = 0; i < segs; i++) {
      const f = i / (segs - 1);
      const span = f * (pts.length - 1);
      const idx = Math.min(pts.length - 2, Math.floor(span));
      const lf = span - idx;
      const cx = lerp(pts[idx][0], pts[idx + 1][0], lf);
      const cy = lerp(pts[idx][1], pts[idx + 1][1], lf);
      const hw = lerp(startW, endW, f * f * 0.65 + f * 0.35) * 0.5;
      const ix = Math.round(cx), iy = Math.round(cy), r = Math.max(1, Math.round(hw));
      this.rect(ix - r - 2, iy, (r + 2) * 2, 2, bankHex);
      this.rect(ix - r, iy, r * 2, 2, waterDeep);
      this.rect(ix - Math.max(1, Math.round(r * 0.72)), iy, Math.max(2, Math.round(r * 1.44)), 2, waterMid);
      // Scrolling diagonal water foam highlight bands!
      const flow = ((f * 7.5 - t * 1.4) % 1 + 1) % 1;
      if (flow < 0.28) {
        const fx = ix + Math.round((flow - 0.14) * r * 1.8);
        this.rect(fx - Math.max(1, Math.round(r * 0.3)), iy, Math.max(2, Math.round(r * 0.6)), 1, foamHex);
      }
    }
  }

  // 5) Plane-6 Extreme Foreground Overhanging Tree + Swaying Vines + Corner Fairy Lights（超近景暗色画框！）
  drawOverhangingTreeFrame(side = 'left', t = 0, opts = {}) {
    const {
      trunkDark = '#291b1e', trunkMid = '#4a3130',
      leafDeep = '#1a3833', leafMid = '#326946', leafLit = '#6cb054',
      vines = true, fairyLights = true,
    } = opts;
    const isL = side === 'left';
    const tx = isL ? 0 : this.w - 22;
    this.rect(tx, 26, 22, this.h - 26, trunkDark);
    this.rect(isL ? 15 : tx + 2, 28, 5, this.h - 28, trunkMid);
    // Overhanging leafy canopy bough across top corner
    const boughLen = Math.round(this.w * 0.28);
    const xStart = isL ? 0 : this.w - boughLen;
    for (let i = 0; i < 6; i++) {
      const cx = isL ? 14 + i * Math.round(boughLen / 6) : this.w - 14 - i * Math.round(boughLen / 6);
      const cy = 12 + (i % 2) * 8 + Math.round(i * 1.8);
      const rx = 20 - i * 1.6, ry = 10 - i * 0.6;
      this.ellipse(cx, cy + 3, rx, ry, leafDeep);
      this.ellipse(cx, cy, rx * 0.88, ry * 0.82, leafMid);
      this.ellipse(cx + (isL ? 3 : -3), cy - 2, rx * 0.55, ry * 0.45, leafLit);
    }
    if (vines) {
      for (let v = 0; v < 5; v++) {
        const vx = xStart + 18 + v * Math.round((boughLen - 24) / 5);
        const vLen = 18 + (v % 3) * 10;
        const sw = Math.round(Math.sin(t * 2.1 + v * 1.3) * 2.2);
        this.line(vx, 22, vx + sw, 22 + vLen, leafMid);
      }
    }
    if (fairyLights) {
      // Lower corner curved framing branch with tiny warm glowing fairy lights!
      const yBase = this.h - 10;
      for (let k = 0; k < 5; k++) {
        const fx = isL ? 18 + k * 24 : this.w - 18 - k * 24;
        const fy = yBase - Math.round(Math.sin((k / 4) * Math.PI) * 10);
        this.line(fx - 12, fy + 2, fx + 12, fy - 1, trunkDark);
        this.blendRect(fx - 1, fy - 1, 3, 3, '#ffcf70', 0.45);
        this.setPx(fx, fy, '#fff7d6');
      }
    }
  }

  // ===== v3.3 Niwa-Inspired 2.5D Isometric Diorama, Stippled Halftone Mist & Pixel Fire/Smoke Primitives =====

  // 1) 2:1 Isometric Projection helper (u, v in tile grid units, z in pixels upward)
  isoProject(u, v, z = 0, originX = 240, originY = 76, tileW = 28, tileH = 14) {
    return [
      Math.round(originX + (u - v) * (tileW * 0.5)),
      Math.round(originY + (u + v) * (tileH * 0.5) - z),
    ];
  }

  // 2) Floating 2.5D Isometric Memory-Island Diorama（悬浮箱庭草岛 + 岩石断崖切面 + 千点野花草坪 + 蜿蜒土路！）
  drawIsoDioramaIsland(originX = 240, originY = 76, cols = 8, rows = 8, tileW = 30, tileH = 15, opts = {}) {
    const {
      cliffH = 38, seed = 23,
      grassDark = '#3f6e44', grassMid = '#588c4f', grassLit = '#7cb359',
      cliffLeft = '#5c6670', cliffRight = '#434b57', cliffHi = '#84919c',
      flowers = ['#fff9e6', '#ffe38a', '#f2a2b0', '#cde6ff'],
    } = opts;
    const pTop   = this.isoProject(0, 0, 0, originX, originY, tileW, tileH);
    const pRight = this.isoProject(cols, 0, 0, originX, originY, tileW, tileH);
    const pBot   = this.isoProject(cols, rows, 0, originX, originY, tileW, tileH);
    const pLeft  = this.isoProject(0, rows, 0, originX, originY, tileW, tileH);

    // Jagged rocky cliff cutaway dropping into soft valley mist (left & right exposed island faces!)
    const drawCliffFace = (a, b, baseCol, shadeCol) => {
      const steps = 18;
      for (let i = 0; i < steps; i++) {
        const f0 = i / steps, f1 = (i + 1) / steps;
        const x0 = Math.round(lerp(a[0], b[0], f0)), y0 = Math.round(lerp(a[1], b[1], f0));
        const x1 = Math.round(lerp(a[0], b[0], f1)), y1 = Math.round(lerp(a[1], b[1], f1));
        const jag = Math.round((hash2d(i, seed) - 0.3) * 14);
        const h = cliffH + jag;
        this.fillPoly([[x0, y0], [x1, y1], [x1, y1 + h], [x0, y0 + h]], i % 3 === 0 ? shadeCol : baseCol);
        this.line(x0, y0 + 2, x1, y1 + 2, cliffHi); // crisp sunlit limestone rim!
      }
    };
    drawCliffFace(pLeft, pBot, cliffLeft, '#4a535e');
    drawCliffFace(pBot, pRight, cliffRight, '#323945');

    // Top isometric meadow diamond filled with FBM organic moss/grass tones + dense micro-wildflowers!
    const minX = Math.max(0, pLeft[0] - 2), maxX = Math.min(this.w - 1, pRight[0] + 2);
    const minY = Math.max(0, pTop[1] - 2),  maxY = Math.min(this.h - 1, pBot[1] + 2);
    const hw = tileW * 0.5, hh = tileH * 0.5;
    for (let py = minY; py <= maxY; py++) {
      for (let px = minX; px <= maxX; px++) {
        const dx = px - originX, dy = py - originY;
        const u = (dx / hw + dy / hh) * 0.5;
        const v = (dy / hh - dx / hw) * 0.5;
        if (u < 0 || u > cols || v < 0 || v > rows) continue;
        const n = fbm2d(px * 0.055, py * 0.055, seed, 3);
        const col = n > 0.58 ? grassLit : n > 0.36 ? grassMid : grassDark;
        this.setPx(px, py, col);
        // Subtle 1px wildflower & clover speckles (Niwa signature tactile meadow!)
        const h = hash2d(px * 3 + 1, py * 5 + seed);
        if (h > 0.968) this.setPx(px, py, flowers[(px + py) % flowers.length]);
      }
    }
  }

  // 3) 2.5D Isometric Tiled-Roof House（斜向瓦片屋顶 + 亮银屋脊线 + 暗檐深影 + 暖门灯！）
  drawIsoTiledHouse(cx, cy, w = 36, d = 24, wallH = 18, opts = {}) {
    const {
      wallLit = '#e6e0d4', wallShade = '#b8b2a8', woodDark = '#3d2c28',
      roofDark = '#29303d', roofMid = '#3e4757', ridgeHi = '#a8b8cc', warmGlow = '#ffcf70',
    } = opts;
    const hw = Math.round(w * 0.5), hd = Math.round(d * 0.5);
    const roofH = Math.round(wallH * 0.78);
    // Ground contact shadow beneath eaves
    this.castEllipseShadow(cx + 3, cy + 4, hw + 6, hd + 3, '#1e2b29', 0.45);
    // Left sunlit plaster wall & right shadowed wall
    this.fillPoly([[cx - hw, cy - wallH], [cx, cy - wallH + hd], [cx, cy + hd], [cx - hw, cy]], wallLit);
    this.fillPoly([[cx, cy - wallH + hd], [cx + hw, cy - wallH], [cx + hw, cy], [cx, cy + hd]], wallShade);
    // Timber base foundation & vertical corner beams
    this.line(cx - hw, cy, cx, cy + hd, woodDark);
    this.line(cx, cy + hd, cx + hw, cy, woodDark);
    this.line(cx, cy - wallH + hd, cx, cy + hd, woodDark);
    // Warm glowing doorway/window tucked warmly on left facade
    this.fillPoly([[cx - Math.round(hw * 0.58), cy - 9], [cx - Math.round(hw * 0.25), cy - 9 + Math.round(hd * 0.35)], [cx - Math.round(hw * 0.25), cy + Math.round(hd * 0.35)], [cx - Math.round(hw * 0.58), cy]], warmGlow);
    this.applyAdditiveBloom(cx - Math.round(hw * 0.4), cy - 2, 14, warmGlow, 0.32);

    // Pitched isometric dark-tile roof planes + parallel tile ridges + crisp top silver ridge line!
    const peakL = [cx - Math.round(hw * 0.55), cy - wallH - roofH];
    const peakR = [cx + Math.round(hw * 0.55), cy - wallH - roofH + Math.round(hd * 0.2)];
    this.fillPoly([[cx - hw - 3, cy - wallH + 1], peakL, peakR, [cx + 2, cy - wallH + hd + 2]], roofMid);
    this.fillPoly([peakR, [cx + hw + 3, cy - wallH + 1], [cx + 2, cy - wallH + hd + 2]], roofDark);
    // Slanted tile ribbing lines across roof slope
    for (let i = 1; i <= 5; i++) {
      const f = i / 6;
      const rx0 = Math.round(lerp(peakL[0], peakR[0], f)), ry0 = Math.round(lerp(peakL[1], peakR[1], f));
      const rx1 = Math.round(lerp(cx - hw - 2, cx + 1, f)), ry1 = Math.round(lerp(cy - wallH + 1, cy - wallH + hd + 1, f));
      this.line(rx0, ry0, rx1, ry1, roofDark);
    }
    this.line(peakL[0], peakL[1], peakR[0], peakR[1], ridgeHi); // crisp sunlit ridge highlight!
  }

  // 4) Niwa-Style Stippled Bayer Halftone Mist / Sunlit Pollen Haze（点阵微粒光网与薄雾，绝不糊成毛玻璃！）
  drawStippledMistField(cx, cy, rx, ry, hex = '#eef6ff', density = 0.45, t = 0) {
    const [r, g, b] = hexToRgb(hex);
    const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(this.w - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(this.h - 1, Math.ceil(cy + ry));
    const drift = Math.round(t * 6);
    for (let py = y0; py <= y1; py++) {
      const bRow = ((py + (drift >> 1)) & 3) << 2;
      for (let px = x0; px <= x1; px++) {
        const d = Math.hypot((px - cx) / Math.max(1, rx), (py - cy) / Math.max(1, ry));
        if (d >= 1) continue;
        const falloff = (1 - d) * density;
        const thr = (BAYER4[bRow | ((px - drift) & 3)] + 0.5) / 16;
        if (falloff > thr) this.blendPx(px, py, r, g, b, 0.72);
      }
    }
  }

  // 5) Multi-Tone Organic Pixel Fire + Rising Embers + Bayer-Dithered Smoke Plume（像素烈焰、火星与网点烟柱！）
  drawPixelFireAndSmoke(cx, baseY, scale = 1.0, t = 0, opts = {}) {
    const { smoke = true, wind = 4 } = opts;
    const ix = Math.round(cx), iy = Math.round(baseY);
    if (smoke) {
      // Rising Bayer-stippled charcoal-grey smoke puffs drifting with the wind
      for (let s = 0; s < 5; s++) {
        const p = ((t * 0.45 + s * 0.2) % 1);
        const sx = ix + Math.round(p * wind * 4 * scale + Math.sin(t * 2.5 + s) * 3);
        const sy = iy - Math.round((16 + p * 44) * scale);
        this.drawStippledMistField(sx, sy, (7 + p * 10) * scale, (6 + p * 8) * scale, '#7d838c', (1 - p) * 0.65, t);
      }
    }
    this.applyAdditiveBloom(ix, iy - Math.round(10 * scale), 26 * scale, '#ff8829', 0.42);
    // 3 dancing organic pixel flame tongues (outer crimson -> mid amber -> inner bright gold core!)
    for (let f = -1; f <= 1; f++) {
      const fx = ix + Math.round(f * 4.5 * scale + Math.sin(t * 10 + f * 2) * 1.6);
      const fh = Math.round((14 + (f === 0 ? 7 : 0) + Math.sin(t * 13 + f) * 3) * scale);
      const fw = Math.max(2, Math.round((5.5 - Math.abs(f)) * scale));
      this.fillPoly([[fx - fw, iy], [fx + Math.round(wind * 0.4), iy - fh], [fx + fw, iy]], '#d93d1e');
      this.fillPoly([[fx - Math.round(fw * 0.72), iy], [fx + Math.round(wind * 0.25), iy - Math.round(fh * 0.75)], [fx + Math.round(fw * 0.72), iy]], '#ff9a2e');
      this.fillPoly([[fx - Math.round(fw * 0.42), iy], [fx, iy - Math.round(fh * 0.45)], [fx + Math.round(fw * 0.42), iy]], '#fff4a6');
    }
    // Floating hot ember sparks
    for (let e = 0; e < 7; e++) {
      const p = ((t * 0.85 + hash2d(e, 31)) % 1);
      const ex = ix + Math.round((hash2d(e, 37) - 0.5) * 16 * scale + p * wind * 2);
      const ey = iy - Math.round((8 + p * 34) * scale);
      this.setPx(ex, ey, p < 0.5 ? '#fff2a6' : '#ff7a29');
    }
  }
}

// ============================================================================
// 丰满手绘像素核心组件原语（Painterly Pixel-Art Kit）
// ============================================================================

// 1) 视频 2 同款：平底手绘柔彩云（多簇有机云团 + 暖奶油下缘高光 + 藕粉/淡紫背光心，绝无竖直色块切线！）
export function drawPainterlyCloud(pb, cx, cy, rx, ry, pal, seed = 1) {
  const { rim = '#fff3d6', lit = '#ffe4c4', shade = '#c9bad4' } = pal;
  // 由 4 个重叠扁平云团构成自然手绘轮廓（绝无生硬几何椭圆！）
  const puffs = [
    [cx - rx * 0.42, cy + ry * 0.14, rx * 0.46, ry * 0.62],
    [cx - rx * 0.08, cy - ry * 0.12, rx * 0.52, ry * 0.88],
    [cx + rx * 0.34, cy + ry * 0.08, rx * 0.44, ry * 0.68],
    [cx, cy + ry * 0.22, rx * 0.88, ry * 0.38],
  ];
  const flatBot = Math.round(cy + ry * 0.38);
  const x0 = Math.max(0, Math.floor(cx - rx - 6));
  const x1 = Math.min(pb.w - 1, Math.ceil(cx + rx + 6));
  const y0 = Math.max(0, Math.floor(cy - ry - 6));
  const y1 = Math.min(pb.h - 1, flatBot);

  for (let py = y0; py <= y1; py++) {
    const ny = (py - cy) / ry;
    for (let px = x0; px <= x1; px++) {
      let inside = false;
      let bestD = 9;
      for (const [ux, uy, urx, ury] of puffs) {
        const d = Math.hypot((px - ux) / urx, (py - uy) / ury);
        if (d < bestD) bestD = d;
        if (d <= 1.0) inside = true;
      }
      if (!inside) continue;
      // 云底微微飘散的水平云丝边缘
      const n = valueNoise2d(px * 0.16, py * 0.24, seed);
      if (py >= flatBot - 1 && n < 0.36) continue;
      // 柔和的暖下缘 → 暖中层 → 冷淡紫云顶（平滑斜向受光，彻底消除竖切线！）
      const nx = (px - cx) / rx;
      const litScore = ny * 1.15 - nx * 0.18 + (n - 0.5) * 0.32;
      if (litScore > 0.16) {
        pb.setPx(px, py, rim);
      } else if (litScore > -0.14) {
        pb.setPx(px, py, lit);
      } else {
        pb.setPx(px, py, shade);
      }
    }
  }
}

// 2) 视频 1 同款：4 阶色相偏移雕塑感松树/乔木簇（绝非圆形色块！）
export function drawSculptedFoliagePuff(pb, cx, cy, rx, ry, pal, seed = 10) {
  const {
    deep = '#183b36',
    shadow = '#265c42',
    mid = '#458f48',
    light = '#80c44b',
    rim = '#c4e66c',
  } = pal;
  const x0 = Math.max(0, Math.floor(cx - rx - 3));
  const x1 = Math.min(pb.w - 1, Math.ceil(cx + rx + 3));
  const y0 = Math.max(0, Math.floor(cy - ry - 3));
  const y1 = Math.min(pb.h - 1, Math.ceil(cy + ry + 3));

  for (let py = y0; py <= y1; py++) {
    for (let px = x0; px <= x1; px++) {
      const nx = (px - cx) / rx;
      const ny = (py - cy) / ry;
      // 像素针叶/阔叶的有机锯齿轮廓（非平滑圆！）
      const ang = Math.atan2(ny, nx);
      const lobe = 0.84 + 0.24 * Math.sin(ang * 5 + seed) + 0.14 * valueNoise2d(px * 0.28, py * 0.28, seed);
      const d = Math.hypot(nx, ny) / lobe;
      if (d > 1.0) continue;

      // 光照方向：左上暖阳 (-0.65, -0.75)
      const leafTex = valueNoise2d(px * 0.36, py * 0.36, seed + 7);
      const litVal = -nx * 0.42 - ny * 0.62 + (leafTex - 0.5) * 0.58;

      // 轮廓底边带一圈深墨绿暗廓，顶部不加黑边
      if (d > 0.88 && ny > 0.18) {
        pb.setPx(px, py, deep);
      } else if (litVal > 0.42) {
        pb.setPx(px, py, rim);
      } else if (litVal > 0.14) {
        pb.setPx(px, py, light);
      } else if (litVal > -0.18) {
        pb.setPx(px, py, mid);
      } else if (litVal > -0.46) {
        pb.setPx(px, py, shadow);
      } else {
        pb.setPx(px, py, deep);
      }
    }
  }
}

// 完整海滨扭曲苍松（含树下柔和长投影 + 蜿蜒龟裂暗棕树干 + 分层雕塑云簇树冠！）
export function drawCoastalPine(pb, baseX, baseY, scale = 1.0, seed = 11, flip = 1) {
  // 1) 统一方向的树下柔和投影（向右下投射）
  pb.castEllipseShadow(baseX + flip * 10 * scale, baseY + 3 * scale, 32 * scale, 10 * scale, '#2e4552', 0.44);

  // 2) 扭曲有机主干与分枝（带暖褐亮侧 + 深棕暗侧！）
  const trunkPts = [
    [baseX, baseY],
    [baseX - flip * 5 * scale, baseY - 12 * scale],
    [baseX - flip * 9 * scale, baseY - 25 * scale],
    [baseX - flip * 3 * scale, baseY - 38 * scale],
    [baseX + flip * 4 * scale, baseY - 49 * scale],
  ];
  for (let i = 0; i < trunkPts.length - 1; i++) {
    const [ax, ay] = trunkPts[i], [bx, by] = trunkPts[i + 1];
    const r = Math.max(1.5, (4.0 - i * 0.65) * scale);
    pb.thickLine(ax, ay, bx, by, r + 0.8, '#2b1b16');
    pb.thickLine(ax, ay, bx, by, r, '#5e3c28');
    pb.line(ax - 1, ay, bx - 1, by, '#8c6142'); // 左侧树皮受光高光！
  }
  // 侧伸主枝
  pb.thickLine(baseX - flip * 8 * scale, baseY - 24 * scale, baseX - flip * 25 * scale, baseY - 31 * scale, 1.8 * scale, '#3b241a');
  pb.thickLine(baseX - flip * 3 * scale, baseY - 36 * scale, baseX + flip * 22 * scale, baseY - 41 * scale, 1.6 * scale, '#3b241a');

  // 根部草簇
  drawGrassTuft(pb, baseX - 5 * scale, baseY + 1, '#3b6e3c', '#74ad4a', 1);
  drawGrassTuft(pb, baseX + 5 * scale, baseY + 2, '#2d5738', '#5e9643', 2);

  // 3) 多层次错落松针云簇（严格按底→顶绘制，形成 V1 级别厚重雕塑层叠！）
  const pal = {
    deep: '#173836',
    shadow: '#245842',
    mid: '#3f8a48',
    light: '#76bf49',
    rim: '#b6de64',
  };
  const clusters = [
    [-26 * flip, -32, 16, 7.5],
    [-14 * flip, -36, 15, 7.5],
    [20 * flip, -42, 18, 8.0],
    [4 * flip, -45, 17, 8.5],
    [-12 * flip, -48, 16, 8.0],
    [10 * flip, -54, 15, 7.5],
    [-2 * flip, -57, 14, 7.0],
  ];
  for (let i = 0; i < clusters.length; i++) {
    const [dx, dy, rx, ry] = clusters[i];
    drawSculptedFoliagePuff(
      pb,
      baseX + dx * scale,
      baseY + dy * scale,
      rx * scale,
      ry * scale,
      pal,
      seed + i * 19
    );
  }
}

// 3) 视频 1 & 3 同款：立体多面礁石/青石（带暖顶光面 + 苔藓 + 底部长投影！）
export function drawSculptedRock(pb, cx, cy, rx, ry, seed = 3, withMoss = true) {
  pb.castEllipseShadow(cx + rx * 0.25, cy + ry * 0.45, rx * 1.15, ry * 0.55, '#2b404f', 0.42);
  const x0 = Math.max(0, Math.floor(cx - rx - 2));
  const x1 = Math.min(pb.w - 1, Math.ceil(cx + rx + 2));
  const y0 = Math.max(0, Math.floor(cy - ry - 2));
  const y1 = Math.min(pb.h - 1, Math.ceil(cy + ry + 2));
  for (let py = y0; py <= y1; py++) {
    for (let px = x0; px <= x1; px++) {
      const nx = (px - cx) / rx;
      const ny = (py - cy) / ry;
      const jag = 0.85 + 0.2 * Math.sin(Math.atan2(ny, nx) * 4 + seed) + 0.1 * valueNoise2d(px * 0.35, py * 0.35, seed);
      const d = Math.hypot(nx, ny * (ny > 0 ? 1.3 : 0.95)) / jag;
      if (d > 1.0) continue;
      if (d > 0.88) {
        pb.setPx(px, py, '#38444d');
      } else if (withMoss && ny < -0.25 && valueNoise2d(px * 0.3, py * 0.3, seed + 5) > 0.42) {
        pb.setPx(px, py, nx < 0 ? '#78b058' : '#4a8048');
      } else if (nx * 0.5 + ny * 0.8 < -0.22) {
        pb.setPx(px, py, '#b8c4c9'); // 亮顶斜面
      } else if (nx * 0.5 + ny * 0.8 < 0.24) {
        pb.setPx(px, py, '#84939c'); // 中灰岩面
      } else {
        pb.setPx(px, py, '#566470'); // 背光冷蓝灰面
      }
    }
  }
}

// 4) 视频 3 同款：三瓣有机小草簇 + 散落野花（消灭空白死板地面！）
export function drawGrassTuft(pb, x, y, darkHex = '#3b6642', lightHex = '#7cb356', seed = 1, wind = 0) {
  const ix = Math.round(x), iy = Math.round(y);
  const w = Math.round(wind);
  const blades = [
    [-2, -4 - (seed % 2), darkHex],
    [0, -5 - ((seed + 1) % 2), lightHex],
    [2, -3 - (seed % 2), darkHex],
  ];
  for (const [bx, by, col] of blades) {
    pb.line(ix, iy, ix + bx + w, iy + by, col);
  }
}

export function drawWildflower(pb, x, y, petalHex = '#fff8e8', centerHex = '#f5c742', stemHex = '#487846', wind = 0) {
  const ix = Math.round(x), iy = Math.round(y);
  const wx = Math.round(wind);
  pb.line(ix, iy, ix + wx, iy - 3, stemHex);
  const fx = ix + wx, fy = iy - 4;
  pb.setPx(fx, fy - 1, petalHex);
  pb.setPx(fx - 1, fy, petalHex);
  pb.setPx(fx + 1, fy, petalHex);
  pb.setPx(fx, fy + 1, petalHex);
  pb.setPx(fx, fy, centerHex);
}

// 5) 视频 2 同款：底端深色前景草丛剪影框景（一秒拉出电影 4 层纵深！）
export function drawForegroundSilhouetteGrass(pb, t, baseY = 236, maxH = 38, pal = {}) {
  const {
    back = '#3c5749',
    mid = '#2c423a',
    front = '#1e2e2b',
    tip = '#c9b468',
  } = pal;

  // 三层由远到近的前景起伏草墙 + 随风摇曳的细密草叶尖端！
  const layers = [
    { yOff: -4, hScale: 0.72, col: back, freq: 0.025, seed: 101, windMul: 0.7 },
    { yOff: 5,  hScale: 0.85, col: mid,  freq: 0.036, seed: 202, windMul: 1.0 },
    { yOff: 15, hScale: 1.0,  col: front, freq: 0.05, seed: 303, windMul: 1.3 },
  ];

  for (let li = 0; li < layers.length; li++) {
    const L = layers[li];
    for (let px = 0; px < pb.w; px++) {
      // 两侧略高、中间稍低，形成天然取景框（Vignette Framing）！
      const edgeLift = Math.pow(Math.abs((px / pb.w) * 2 - 1), 1.8) * 14;
      const hill = fbm1d(px * L.freq, L.seed, 3) * maxH * L.hScale;
      const bladeSpike = (hash2d(px, L.seed) > 0.52 ? (hash2d(px, L.seed + 9) * 11) : 0);
      const topY = Math.round(baseY + L.yOff - hill * 0.55 - edgeLift - bladeSpike);
      const windLean = Math.round(Math.sin(t * 2.2 + px * 0.035 + li) * 2.2 * L.windMul);
      // 实心草底
      for (let py = Math.max(0, topY + 6); py < pb.h; py++) {
        pb.setPx(px, py, L.col);
      }
      // 顶部随风倾斜的细草茎
      if (topY < pb.h) {
        pb.line(px, Math.min(pb.h - 1, topY + 7), px + windLean, Math.max(0, topY), L.col);
        // 偶发金色夕阳草尖高光（还原视频 2 前景草尖被斜阳擦亮的细节！）
        if (li === 0 && hash2d(px, 777) > 0.86) {
          pb.setPx(px + windLean, Math.max(0, topY), tip);
          pb.setPx(px + windLean, Math.max(0, topY + 1), tip);
        }
      }
    }
  }
}

// 6) 视频 3 同款：弯曲鹅卵石小路（每块石头独立亮暗与暖灰微差！）
export function drawCobblePathSegment(pb, pathCenterFn, halfWidthFn, y0, y1, seed = 41) {
  // 先铺暖沙土路基
  for (let py = y0; py <= y1; py++) {
    const cx = pathCenterFn(py);
    const hw = halfWidthFn(py);
    for (let px = Math.floor(cx - hw); px <= Math.ceil(cx + hw); px++) {
      if (px < 0 || px >= pb.w) continue;
      const n = hash2d(px, py);
      pb.setPx(px, py, n > 0.55 ? '#c7ba9d' : '#b3a486');
    }
  }
  // 铺设不规则手绘鹅卵石块
  for (let py = y0 + 2; py < y1 - 1; py += 5) {
    const cx = pathCenterFn(py);
    const hw = halfWidthFn(py);
    for (let dx = -hw + 3; dx < hw - 2; dx += 7) {
      const h = hash2d(Math.round(cx + dx), py + seed);
      if (h < 0.2) continue;
      const sx = cx + dx + (h - 0.5) * 4;
      const sy = py + (hash2d(py, Math.round(dx) + seed) - 0.5) * 3;
      const rx = 2.2 + hash2d(Math.round(sx), py) * 1.8;
      const ry = 1.4 + hash2d(py, Math.round(sx)) * 0.9;
      const tone = hash2d(Math.round(sx) * 3, py * 5);
      const topC = tone > 0.6 ? '#ebe5d5' : tone > 0.3 ? '#dbd2be' : '#cfc5b0';
      const botC = '#8a8274';
      pb.ellipse(sx, sy + 0.6, rx, ry, botC);
      pb.ellipse(sx - 0.3, sy - 0.2, rx * 0.92, ry * 0.85, topC);
    }
  }
}

// 7) 480x270 精致 Q 版两位阿皮主角（100% 保持已确认的穿搭/发色/眼镜识别度，升级为 26px 细腻比例 + 阳光轮廓高光 + 长投影！）
export function drawHeroHD(pb, cx, footY, who = 'me', opts = {}) {
  const {
    t = 0,
    facing = 1,
    pose = 'idle',
    expr = 'smile',
    back = false,
    hat = null,       // 'mongol' | null
    scarf = null,     // hex | null
    barefoot = false,
    sunSide = -1,     // -1 左上阳光, 1 右上阳光
    shadow = true,
    tintShadow = '#2b4454',
    scale = 1,
  } = opts;

  const ix = Math.round(cx);
  const iy = Math.round(footY);
  const bob = pose === 'walk' ? Math.round(Math.abs(Math.sin(t * 7)) * -1.2) : Math.round(Math.sin(t * 2.5 + (who === 'you' ? 1.4 : 0)) * 0.4);
  const by = iy + bob;

  // 1) 统一方向实感长投影（人物脚下向右下斜伸）
  if (shadow) {
    pb.castEllipseShadow(ix + (-sunSide) * 5, iy + 1, 9, 3.2, tintShadow, 0.46);
  }

  const out = '#23192e';
  const skin = '#ffe2cf';
  const skinSh = '#ebbea8';
  const blush = '#f598a4';
  const jeans = '#3d6399';
  const jeansSh = '#2a4570';
  const hairMain = who === 'me' ? '#3b2922' : '#26202e';
  const hairHi = who === 'me' ? '#634639' : '#4a4159';
  const hairSh = '#18121f';

  const hy = by - 27;
  const windHair = Math.round(Math.sin(t * 3.8 + (who === 'you' ? 1 : 0)) * 1.2);

  // 先画阿皮 B 的背后过肩长发层（必须在躯干之前绘制，避免遮挡正面浅灰毛衣和金项链！）
  if (who === 'you' && !back) {
    pb.rect(ix - 8, hy + 2, 16, 17, out);
    pb.rect(ix - 7, hy + 3, 14, 15, hairMain);
    pb.rect(ix - 8 + windHair, hy + 14, 3, 5, hairMain);
    pb.rect(ix + 5 + windHair, hy + 14, 3, 5, hairSh);
  }

  // 2) 腿与鞋（或海边光脚！）
  const step = pose === 'walk' ? Math.round(Math.sin(t * 7) * 2) : 0;
  if (barefoot) {
    // 卷起裤脚 + 小脚丫
    pb.rect(ix - 4, by - 7, 3, 4, jeans); pb.rect(ix + 1, by - 7, 3, 4, jeansSh);
    pb.rect(ix - 4, by - 3 + step, 3, 3, skin); pb.rect(ix + 1, by - 3 - step, 3, 3, skinSh);
  } else {
    pb.rect(ix - 4, by - 7, 3, 5, jeans); pb.rect(ix + 1, by - 7, 3, 5, jeansSh);
    pb.rect(ix - 5, by - 2 + step, 4, 2, '#f5f2eb'); pb.rect(ix + 1, by - 2 - step, 4, 2, '#ded9ce');
    pb.rect(ix - 5, by + step, 4, 1, out); pb.rect(ix + 1, by - step, 4, 1, out);
  }

  // 3) 身体躯干（100% 保持两位阿皮标志性穿搭！）
  if (who === 'me') {
    // 阿皮 A：标志性艺术油画撞色开衫（孔雀绿/暖橘/宝蓝/亮黄）+ 黑色高领内搭
    pb.rect(ix - 6, by - 16, 12, 10, out);
    pb.rect(ix - 5, by - 15, 10, 8, '#1e5f7a'); // 蓝绿底
    pb.rect(ix - 5, by - 14, 4, 3, '#2f8a6e');  // 翡翠绿块
    pb.rect(ix + 1, by - 14, 4, 3, '#e36f36');  // 暖橘红块
    pb.rect(ix - 4, by - 11, 5, 3, '#e8b638');  // 暖金黄块
    pb.rect(ix + 1, by - 11, 4, 3, '#2864a8');  // 宝蓝块
    if (!back) {
      pb.rect(ix - 2, by - 16, 4, 2, '#22212c'); // 黑色小高领！
    }
  } else {
    // 阿皮 B：纯杂色浅灰毛衣 + 细金项链 + 酒红斜挎小包！
    pb.rect(ix - 6, by - 16, 12, 10, out);
    pb.rect(ix - 5, by - 15, 10, 8, '#a6adb8');
    pb.rect(ix - 5, by - 15, 4, 8, '#b9c0cc'); // 受光侧浅灰
    pb.rect(ix + 2, by - 15, 3, 8, '#878f9c'); // 背光侧深灰
    if (!back) {
      pb.rect(ix - 2, by - 14, 4, 1, '#f2d06b'); // 精致金项链
      pb.setPx(ix, by - 13, '#ffe794');
    }
    // 酒红斜挎包带 + 包身
    pb.line(ix - 4, by - 15, ix + 4, by - 8, '#8c313b');
    pb.rect(ix + 2, by - 10, 5, 5, '#6e212a');
    pb.rect(ix + 3, by - 9, 3, 3, '#a83c48');
    pb.setPx(ix + 4, by - 8, '#f0c454'); // 包扣
  }

  // 飘动围巾（可选：承德草原 / 斯德哥尔摩微风！）
  if (scarf) {
    pb.rect(ix - 5, by - 16, 10, 2, scarf);
    const wave = Math.round(Math.sin(t * 4.5) * 1.5);
    pb.line(ix - facing * 5, by - 15, ix - facing * 10, by - 14 + wave, scarf);
    pb.line(ix - facing * 5, by - 14, ix - facing * 9, by - 13 + wave, scarf);
  }

  // 手臂姿势
  if (pose === 'holdRight') {
    pb.rect(ix - 7, by - 14, 2, 5, who === 'me' ? '#2f8a6e' : '#b9c0cc');
    pb.rect(ix + 5, by - 13, 4, 2, skin);
  } else if (pose === 'holdLeft') {
    pb.rect(ix + 5, by - 14, 2, 5, who === 'me' ? '#2864a8' : '#878f9c');
    pb.rect(ix - 9, by - 13, 4, 2, skin);
  } else if (pose === 'reach') {
    pb.rect(ix - 7, by - 14, 2, 5, who === 'me' ? '#2f8a6e' : '#b9c0cc');
    pb.rect(ix + 5, by - 14, 4, 2, skin);
  } else {
    pb.rect(ix - 7, by - 14, 2, 5, who === 'me' ? '#2f8a6e' : '#b9c0cc');
    pb.rect(ix + 5, by - 14, 2, 5, who === 'me' ? '#e36f36' : '#878f9c');
    pb.setPx(ix - 7, by - 9, skin);
    pb.setPx(ix + 6, by - 9, skin);
  }

  // 4) 头部与精致发丝（14×12 圆润 Q 版比例）
  if (who === 'you' && back) {
    // 背面视角的过肩长卷发完整披在肩头！
    pb.rect(ix - 8, hy + 2, 16, 17, out);
    pb.rect(ix - 7, hy + 3, 14, 15, hairMain);
    pb.rect(ix - 8 + windHair, hy + 14, 3, 5, hairMain);
    pb.rect(ix + 5 + windHair, hy + 14, 3, 5, hairSh);
  }

  if (back) {
    // 背面视角（斯德哥尔摩夕阳牵手看海！）
    pb.rect(ix - 7, hy, 14, 12, out);
    pb.rect(ix - 6, hy + 1, 12, 10, hairMain);
    // 顶部暖夕阳轮廓反光沿（Rim Light！）
    pb.rect(ix - 5, hy + 1, 10, 1, hairHi);
    pb.rect(ix - 4, hy + 2, 7, 1, hairHi);
    if (who === 'me') {
      // 干练齐耳栗棕波波头 + 后颈露出一线肤色
      pb.rect(ix - 3, hy + 11, 6, 1, skinSh);
    } else {
      // 长卷发披肩 + 标志性金色小发夹！
      pb.rect(ix - 7, hy + 6, 14, 11, hairMain);
      pb.rect(ix - 6, hy + 15, 12, 2, hairSh);
      pb.rect(ix + 2, hy + 4, 3, 1, '#ffd966'); // 金色小发夹
    }
  } else {
    // 正面视角
    pb.rect(ix - 7, hy, 14, 12, out);
    pb.rect(ix - 6, hy + 1, 12, 10, skin);
    pb.rect(ix + 3, hy + 4, 3, 7, skinSh); // 右侧微微柔暗面
    // 头发与刘海
    pb.rect(ix - 6, hy + 1, 12, 4, hairMain);
    pb.rect(ix - 5, hy + 1, 9, 1, hairHi); // 发顶天使环高光
    if (who === 'me') {
      // 齐耳波波头两侧垂发
      pb.rect(ix - 7, hy + 2, 2, 8, hairMain);
      pb.rect(ix + 5, hy + 2, 2, 8, hairSh);
      pb.rect(ix - 2, hy + 4, 3, 1, hairMain); // 自然斜刘海
    } else {
      // 中分微卷过肩长发 + 标志性金色小发夹
      pb.rect(ix - 7, hy + 2, 2, 12, hairMain);
      pb.rect(ix + 5, hy + 2, 2, 12, hairSh);
      pb.setPx(ix - 4, hy + 4, hairMain); pb.setPx(ix + 3, hy + 4, hairMain);
      pb.rect(ix + 2, hy + 2, 3, 1, '#ffd966'); // 金发夹
    }
    // 表情与标志性眼镜
    if (expr === 'laugh') {
      // 弯弯笑眼 ^_^
      pb.rect(ix - 4, hy + 6, 2, 1, out); pb.rect(ix + 2, hy + 6, 2, 1, out);
      pb.rect(ix - 1, hy + 9, 3, 2, '#e35d76');
    } else {
      pb.rect(ix - 4, hy + 6, 2, 2, out); pb.setPx(ix - 4, hy + 6, '#ffffff');
      pb.rect(ix + 2, hy + 6, 2, 2, out); pb.setPx(ix + 2, hy + 6, '#ffffff');
      pb.rect(ix - 1, hy + 9, 2, 1, '#d96b7c');
    }
    pb.rect(ix - 5, hy + 8, 2, 1, blush);
    pb.rect(ix + 3, hy + 8, 2, 1, blush);

    // 眼镜：阿皮 A 复古方框黑边，阿皮 B 浅金圆框！
    const gCol = who === 'me' ? '#2c2538' : '#d4ae6a';
    pb.rect(ix - 5, hy + 5, 4, 1, gCol); pb.rect(ix - 5, hy + 8, 4, 1, gCol);
    pb.rect(ix - 5, hy + 5, 1, 4, gCol); pb.rect(ix - 2, hy + 5, 1, 4, gCol);
    pb.rect(ix + 1, hy + 5, 4, 1, gCol); pb.rect(ix + 1, hy + 8, 4, 1, gCol);
    pb.rect(ix + 1, hy + 5, 1, 4, gCol); pb.rect(ix + 4, hy + 5, 1, 4, gCol);
    pb.rect(ix - 1, hy + 6, 2, 1, gCol);
  }

  // 可选民族皮毛小帽（承德草原骑马！）
  if (hat === 'mongol') {
    pb.rect(ix - 7, hy - 3, 14, 5, '#262b3d');
    pb.rect(ix - 6, hy - 2, 12, 3, '#3c4561');
    pb.rect(ix - 7, hy + 1, 14, 2, '#4a536b'); // 蓬松毛绒帽檐
    pb.rect(ix - 2, hy - 2, 4, 2, '#e36352'); // 民族红徽章
    pb.setPx(ix, hy - 2, '#ffd859');
  }
}

// 草原骑马骏马 + 主角组合（真实立体马身、飘动鬃毛马尾、长投射阴影！）
export function drawHorseAndRiderHD(pb, cx, footY, who, horsePal, t, sunSide = -1) {
  const ix = Math.round(cx);
  const iy = Math.round(footY);
  const gallop = Math.sin(t * 9 + (who === 'you' ? 2.2 : 0));
  const lift = Math.round(Math.abs(gallop) * -1.8);
  const { body = '#8c4b2b', light = '#b56c42', shade = '#5c2d18', mane = '#2e1810', spot = null } = horsePal;

  // 1) 长斜向草原投影（向右下投射，贴地！）
  pb.castEllipseShadow(ix + 8, iy + 2, 21, 5.5, '#2d4745', 0.48);

  // 2) 四条奔跑马腿（前伸后蹬交替）
  const s1 = Math.round(gallop * 3.5);
  const s2 = -s1;
  pb.thickLine(ix - 8, iy - 10 + lift, ix - 11 + s1, iy, 1.2, shade);
  pb.thickLine(ix - 5, iy - 10 + lift, ix - 4 + s2, iy, 1.2, body);
  pb.thickLine(ix + 6, iy - 10 + lift, ix + 5 + s2, iy, 1.2, shade);
  pb.thickLine(ix + 9, iy - 10 + lift, ix + 12 + s1, iy, 1.2, body);
  // 马蹄
  pb.rect(ix - 12 + s1, iy - 1, 3, 2, '#241816');
  pb.rect(ix + 11 + s1, iy - 1, 3, 2, '#241816');

  // 3) 飘逸马尾
  const tailW = Math.round(Math.sin(t * 7) * 2);
  pb.thickLine(ix - 12, iy - 15 + lift, ix - 20, iy - 10 + lift + tailW, 1.8, mane);
  pb.line(ix - 18, iy - 11 + lift + tailW, ix - 22, iy - 7 + lift + tailW, mane);

  // 4) 骏马躯干（暖顶受光面 + 深底暗面 + 可选花斑 + 彩绘蒙古鞍毯！）
  pb.ellipse(ix, iy - 14 + lift, 14, 6.2, shade);
  pb.ellipse(ix, iy - 15 + lift, 13.5, 5.2, body);
  pb.ellipse(ix - 2, iy - 17 + lift, 10, 2.5, light);
  if (spot) {
    pb.ellipse(ix - 5, iy - 14 + lift, 4, 3, spot);
    pb.ellipse(ix + 4, iy - 13 + lift, 3.5, 2.5, spot);
  }
  // 精美红金民族鞍毯
  pb.fillPoly([
    [ix - 6, iy - 20 + lift], [ix + 5, iy - 20 + lift],
    [ix + 6, iy - 12 + lift], [ix - 7, iy - 12 + lift],
  ], '#c43b46');
  pb.rect(ix - 6, iy - 13 + lift, 12, 1, '#f5d262');

  // 5) 昂首马颈、马头与迎风鬃毛
  pb.fillPoly([
    [ix + 8, iy - 14 + lift], [ix + 14, iy - 26 + lift],
    [ix + 20, iy - 24 + lift], [ix + 13, iy - 12 + lift],
  ], body);
  pb.line(ix + 10, iy - 18 + lift, ix + 14, iy - 26 + lift, light);
  // 鬃毛
  pb.thickLine(ix + 8, iy - 19 + lift, ix + 13, iy - 27 + lift, 1.5, mane);
  // 马头与吻部
  pb.fillPoly([
    [ix + 13, iy - 28 + lift], [ix + 23, iy - 24 + lift],
    [ix + 21, iy - 20 + lift], [ix + 13, iy - 22 + lift],
  ], body);
  pb.rect(ix + 14, iy - 30 + lift, 2, 3, body); // 尖耳
  pb.setPx(ix + 17, iy - 25 + lift, '#1a1214'); // 亮眼
  pb.line(ix + 20, iy - 21 + lift, ix + 5, iy - 22 + lift, '#4a2b1c'); // 缰绳

  // 6) 鞍上阿皮主角（戴蒙古毛帽 + 随风飘起暖围巾！）
  drawHeroHD(pb, ix - 1, iy - 13 + lift, who, {
    t, facing: 1, pose: 'idle', expr: 'laugh',
    hat: 'mongol',
    scarf: who === 'me' ? '#e85d54' : '#f2c15a',
    shadow: false,
  });

  // 7) 马蹄扬起的金色草尘微粒
  for (let i = 0; i < 3; i++) {
    const p = ((t * 2.2 + i * 0.35) % 1);
    const dx = ix - 14 - p * 14;
    const dy = iy - 1 - Math.sin(p * Math.PI) * 5;
    pb.softGlow(dx, dy, 3.2 - p * 1.5, '#f2d99b', (1 - p) * 0.45);
  }
}
