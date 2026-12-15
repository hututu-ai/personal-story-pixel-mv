// ============================================================================
// Personal Story Pixel MV Studio v4.0 — World, Architecture & Diorama Primitives
// Palettes · Sky & Clouds · Brick & Skyline · PixelCore 6-Plane Landscape
// Sculpted 4-Tone Trees & Rocks · Ground Ecology · Niwa 2.5D Isometric Diorama
// ============================================================================

import { lerp, hash2d, fbm1d, valueNoise2d, fbm2d, hexToU32 } from './engine.js';
import { applyAdditiveBloom } from './atmosphere.js';

export const PALETTES = {
  twilightMauve: {
    sky: ['#2b1e42', '#4f3561', '#7a5479', '#a87b8e', '#c99da1'],
    farCity: '#392854', nearCity: '#24183b', rim: '#82608a',
    brickA: '#543c6b', brickB: '#442e59', brickMortar: '#2f1f42', brickHi: '#7b5c94', outline: '#241838',
  },
  midnightClock: {
    sky: ['#100d26', '#1c1840', '#2e2761', '#453b7d'],
    nebula: '#6c5ba6', farCity: '#1a1538', nearCity: '#120e29', rim: '#594c8f', outline: '#1a1433',
  },
  pastelDream: {
    sky: ['#82a2e8', '#adb6f2', '#dcc2ed', '#f7d2e4', '#ffeadb'],
    cloudTop: '#fffcff', cloudMid: '#fae8f4', cloudBot: '#dfcae8', outline: '#4f3b4a',
  },
  sakuraSunset: {
    sky: ['#2c2254', '#6e4578', '#ba6a80', '#ed9d7b', '#ffd49e'],
    seaTop: '#cc7a7c', seaBot: '#382a59', outline: '#3b243b',
  },
  rainyIndigo: {
    sky: ['#0f1329', '#192040', '#242e57', '#354373'],
    groundTop: '#1d253d', groundBot: '#111629', outline: '#14182b',
  },
  cozyWarm: {
    wallTop: '#4a354d', wallBot: '#36253b', woodBase: '#7d5642', woodDark: '#573a2b', woodHi: '#996b52', lampGlow: '#ffe294', outline: '#332026',
  },
  coastalMint: {
    sky: ['#5c9de3', '#8cc2f2', '#c2e2fa', '#f5efe6'],
    cloudTop: '#ffffff', cloudMid: '#edf6ff', cloudBot: '#c7ddf2', outline: '#2b3d54',
  },
  cosmicVoid: {
    sky: ['#08071a', '#131033', '#231b4f', '#362969'],
    nebulaA: '#6b4899', nebulaB: '#4a85a8', outline: '#14102b',
  },
  meadowDaylight: {
    sky: ['#65a8e6', '#94cbf5', '#cde8fc', '#f7f4e6'],
    grassLit: '#a8cf63', grassMid: '#6ba854', grassShade: '#3d6e4c', outline: '#213630',
  },
  goldenClimax: {
    sky: ['#1b1840', '#54356b', '#b85c6b', '#f09c59', '#ffe39c'],
    goldCore: '#fff6cc', goldMid: '#ffd06b', outline: '#2b1933',
  },
};

// ===== Architecture & Sky Primitives =====

export function outlinedBox(pb, x, y, w, h, fillHex, borderHex = '#241838') {
  const ix = Math.round(x), iy = Math.round(y), iw = Math.round(w), ih = Math.round(h);
  if (iw <= 1 || ih <= 1) return;
  pb.rect(ix + 1, iy, iw - 2, ih, borderHex);
  pb.rect(ix, iy + 1, iw, ih - 2, borderHex);
  if (iw > 2 && ih > 2) pb.rect(ix + 1, iy + 1, iw - 2, ih - 2, fillHex);
}

export function drawBrickWall(pb, x, y, w, h, baseHex = '#543c6b', mortarHex = '#2f1f42', hiHex = '#7b5c94', bh = 5, bw = 10) {
  pb.rect(x, y, w, h, mortarHex);
  for (let row = 0; row * bh < h; row++) {
    const by = y + row * bh;
    const offset = (row % 2) * Math.floor(bw / 2);
    for (let bx = x - offset; bx < x + w; bx += bw) {
      const rx = Math.max(x, bx + 1);
      const rw = Math.min(x + w, bx + bw) - rx;
      const rh = Math.min(y + h, by + bh - 1) - by;
      if (rw <= 0 || rh <= 0) continue;
      const rnd = hash2d(bx, by);
      pb.rect(rx, by, rw, rh, rnd > 0.76 ? hiHex : baseHex);
      if (rh >= 3 && rnd > 0.35) pb.blendRect(rx, by, rw, 1, '#ffffff', 0.12);
    }
  }
}

export function drawCrossStar(pb, x, y, size = 2, coreHex = '#ffffff', wingHex = '#d9d4ff') {
  const ix = Math.round(x), iy = Math.round(y);
  pb.setPx(ix, iy, hexToU32(coreHex));
  const wu = hexToU32(wingHex);
  for (let k = 1; k <= size; k++) {
    pb.setPx(ix - k, iy, wu); pb.setPx(ix + k, iy, wu);
    pb.setPx(ix, iy - k, wu); pb.setPx(ix, iy + k, wu);
  }
}

export function drawStarfield(pb, t, x0, y0, w, h, count = 75, crossRatio = 0.12, seed = 101) {
  for (let i = 0; i < count; i++) {
    const sx = x0 + Math.floor(hash2d(i, seed) * w);
    const sy = y0 + Math.floor(hash2d(i, seed + 1) * h);
    const phase = hash2d(i, seed + 2) * 6.28;
    const tw = 0.5 + 0.5 * Math.sin(t * (1.8 + (i % 4) * 0.6) + phase);
    if (tw < 0.22) continue;
    const col = i % 5 === 0 ? '#ffe9b8' : (i % 4 === 0 ? '#c4dfff' : '#ffffff');
    if (hash2d(i, seed + 3) < crossRatio && tw > 0.62) {
      drawCrossStar(pb, sx, sy, tw > 0.85 ? 2 : 1, col, '#b8b0e8');
    } else {
      pb.blendRect(sx, sy, 1, 1, col, 0.35 + tw * 0.65);
    }
  }
}

export function drawCraterMoon(pb, cx, cy, r = 14, glowAlpha = 0.24) {
  pb.softGlow(cx, cy, r * 2.4, '#fff2c9', glowAlpha);
  pb.ditherCircle(cx + r * 0.12, cy - r * 0.12, r, '#fff7dc', '#e8d5b0', 3);
  const icx = Math.round(cx), icy = Math.round(cy), ir = Math.ceil(r);
  for (let dy = -ir; dy <= ir; dy++) {
    for (let dx = -ir; dx <= ir; dx++) {
      if (dx * dx + dy * dy <= r * r && dx < -r * 0.36 + Math.abs(dy) * 0.22) {
        pb.blendPx(icx + dx, icy + dy, 168, 145, 132, 0.34);
      }
    }
  }
  const craters = [
    { dx: -0.25, dy: -0.22, cr: 0.22 }, { dx: 0.22, dy: 0.18, cr: 0.18 },
    { dx: -0.05, dy: 0.34, cr: 0.13 },  { dx: 0.30, dy: -0.26, cr: 0.12 },
  ];
  for (const c of craters) {
    pb.circle(cx + c.dx * r, cy + c.dy * r, Math.max(1.2, c.cr * r), '#d1b994');
    pb.setPx(Math.round(cx + c.dx * r + 1), Math.round(cy + c.dy * r + 1), hexToU32('#bfa37e'));
  }
}

// Flat-bottomed painterly soft clouds (zero black outline, zero vertical hard seams)
export function drawPainterlyCloud(pb, cx, cy, rx, ry, pal = {}, seed = 1) {
  const { rim = '#fff6e6', lit = '#ffe8d4', shade = '#c9bad4' } = pal;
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
    const ny = (py - cy) / Math.max(1, ry);
    for (let px = x0; px <= x1; px++) {
      let inside = false;
      for (const [ux, uy, urx, ury] of puffs) {
        if (Math.hypot((px - ux) / Math.max(1, urx), (py - uy) / Math.max(1, ury)) <= 1.0) {
          inside = true; break;
        }
      }
      if (!inside) continue;
      const n = valueNoise2d(px * 0.18, py * 0.26, seed);
      if (py >= flatBot - 1 && n < 0.36) continue;
      const nx = (px - cx) / Math.max(1, rx);
      const litScore = -ny * 0.95 - nx * 0.20 + (n - 0.5) * 0.32;
      pb.setPx(px, py, litScore > 0.22 ? rim : litScore > -0.18 ? lit : shade);
    }
  }
}

export function drawSkyWisps(pb, t, yMin = 14, yMax = 96, count = 8, speed = 8) {
  for (let i = 0; i < count; i++) {
    const len = 18 + Math.floor(hash2d(i, 411) * 28);
    const wy = yMin + Math.floor(hash2d(i, 412) * (yMax - yMin));
    const span = pb.w + 50;
    const wx = ((hash2d(i, 413) * span - t * (speed + (i % 3) * 3)) % span + span) % span - 25;
    pb.blendRect(wx, wy, len, 1, '#ffffff', 0.32);
    pb.blendRect(wx + 4, wy + 1, Math.max(4, len - 8), 1, '#fff2fa', 0.16);
  }
}

export function drawSkylineSilhouette(pb, scrollX, groundY, opts = {}) {
  const {
    seed = 77, fillHex = '#24183b', rimHex = '#6c5085', winHex = '#ffe294',
    minH = 18, maxH = 56, stepW = 24, winRate = 0.28, includeClockTower = false,
  } = opts;
  const startIdx = Math.floor(scrollX / stepW) - 1;
  const count = Math.ceil(pb.w / stepW) + 3;
  for (let k = 0; k < count; k++) {
    const i = startIdx + k;
    const bx = Math.round(i * stepW - scrollX);
    const bw = stepW - 1 + Math.floor(hash2d(i, seed) * 6);
    const bh = minH + Math.floor(hash2d(i, seed + 1) * (maxH - minH));
    const by = groundY - bh;
    pb.rect(bx, by, bw, bh, fillHex);
    pb.rect(bx, by, bw, 1, rimHex);
    if (hash2d(i, seed + 2) > 0.55) {
      const ph = 5 + Math.floor(hash2d(i, seed + 3) * 6);
      for (let r = 0; r < ph; r++) {
        const inset = Math.round((r / ph) * (bw * 0.45));
        pb.rect(bx + inset, by - r - 1, Math.max(2, bw - inset * 2), 1, fillHex);
      }
    }
    if (includeClockTower && i % 9 === 5) {
      const tx = bx + 4, tw = 14, th = bh + 24, ty = groundY - th;
      pb.rect(tx, ty, tw, th, fillHex);
      for (let r = 0; r < 14; r++) {
        const w2 = Math.max(1, Math.round(tw * (1 - r / 14)));
        pb.rect(tx + Math.floor((tw - w2) / 2), ty - r, w2, 1, fillHex);
      }
      pb.circle(tx + 7, ty + 9, 4, '#fff2c2');
      pb.line(tx + 7, ty + 9, tx + 7, ty + 6, fillHex);
      pb.line(tx + 7, ty + 9, tx + 9, ty + 9, fillHex);
    }
    for (let wy = by + 5; wy < groundY - 6; wy += 8) {
      for (let wx = bx + 3; wx < bx + bw - 4; wx += 6) {
        if (hash2d(wx + i * 13, wy) < winRate) pb.rect(wx, wy, 2, 3, winHex);
      }
    }
  }
}

export function drawFairyLights(pb, x0, x1, y, sag = 7, t = 0, bulbStep = 16) {
  const span = Math.max(1, x1 - x0);
  const cols = ['#ffe88a', '#ffa6cc', '#9ce6ff', '#ffd080'];
  let prevX = x0, prevY = y;
  for (let x = x0 + 2; x <= x1; x += 2) {
    const f = (x - x0) / span;
    const cy = Math.round(y + Math.sin(f * Math.PI) * sag);
    pb.line(prevX, prevY, x, cy, '#3a2d4d');
    prevX = x; prevY = cy;
  }
  for (let x = x0 + bulbStep; x < x1 - 4; x += bulbStep) {
    const f = (x - x0) / span;
    const cy = Math.round(y + Math.sin(f * Math.PI) * sag);
    const idx = Math.floor(x / bulbStep);
    const col = cols[idx % cols.length];
    const pulse = 0.24 + 0.12 * Math.sin(t * 3.2 + idx * 1.3);
    applyAdditiveBloom(pb, x, cy + 2, 7, col, pulse);
    pb.rect(x - 1, cy + 1, 2, 2, col);
  }
}

export function drawAnalogClock(pb, cx, cy, r = 34, t = 0, rimHex = '#c49143', outlineHex = '#5c3c1e') {
  pb.circle(cx, cy, r + 3, outlineHex);
  pb.circle(cx, cy, r + 2, rimHex);
  pb.circle(cx, cy, r, '#e8be6b');
  pb.ditherCircle(cx, cy, r - 1, '#fffbe0', '#f5e2ad', 4);
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const inner = k % 3 === 0 ? r - 6 : r - 4;
    pb.line(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner, cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2), '#4a3c63');
  }
  const minA = -Math.PI / 2 + t * 0.65, hrA = -Math.PI / 2 + t * 0.08 + 0.5, secA = -Math.PI / 2 + t * 2.4;
  pb.line(cx, cy, cx + Math.cos(hrA) * (r * 0.5), cy + Math.sin(hrA) * (r * 0.5), '#292040');
  pb.line(cx, cy, cx + Math.cos(minA) * (r * 0.72), cy + Math.sin(minA) * (r * 0.72), '#292040');
  pb.line(cx, cy, cx + Math.cos(secA) * (r * 0.78), cy + Math.sin(secA) * (r * 0.78), '#d9534f');
  pb.circle(cx, cy, 1.8, '#c49143');
}

export function drawFloatingMemoryPolaroid(pb, x, y, t, dissolve = 0.0, skyTint = '#9cd8ff', grassTint = '#6bc77a') {
  const px = Math.round(x), py = Math.round(y + Math.sin(t * 2.2) * 3);
  const pw = 22, ph = 26;
  for (let dy = 0; dy < ph; dy++) {
    for (let dx = 0; dx < pw; dx++) {
      if (dissolve > 0 && dy / ph > 1 - dissolve * 1.1) {
        if (((dx + dy) & 1) === 0 || hash2d(dx, dy) < dissolve) continue;
      }
      const inPhoto = dx >= 2 && dx < pw - 2 && dy >= 2 && dy < ph - 7;
      pb.setPx(px + dx, py + dy, hexToU32(inPhoto ? (dy < 12 ? skyTint : grassTint) : '#f7f5fc'));
    }
  }
}

// ===== PixelCore 6-Plane Landscape & Ground Ecology Primitives =====

// Plane 1: Faceted directional-normal mountain range + horizontal valley mist band
export function drawFacetedMountainRange(pb, baseY, peaks, opts = {}) {
  const {
    litHex = '#f5ecd2', midHex = '#9cb4cc', shadowHex = '#597499', deepHex = '#3b5278',
    mistHex = '#edf4fc', mistY = null, mistH = 4,
  } = opts;
  for (const [px, py, lw, rw] of peaks) {
    const ridgeX = px + Math.round((rw - lw) * 0.08);
    pb.fillPoly([[px - lw, baseY], [px, py], [ridgeX, baseY]], litHex);
    pb.fillPoly([[px - Math.round(lw * 0.38), baseY], [px, py], [ridgeX, baseY]], midHex);
    pb.fillPoly([[px, py], [px + rw, baseY], [ridgeX, baseY]], shadowHex);
    pb.fillPoly([[px, py], [px + Math.round(rw * 0.52), baseY], [ridgeX, baseY]], deepHex);
  }
  if (mistY !== null) {
    for (let x = 0; x < pb.w; x++) {
      const w = Math.sin(x * 0.04) * 1.6;
      const mh = Math.max(1, Math.round(mistH + Math.cos(x * 0.025) * 1.4));
      pb.blendRect(x, Math.round(mistY + w), 1, mh, mistHex, 0.72);
    }
  }
}

// Plane 4: Perspective S-curve winding stream + scrolling foam highlights
export function drawWindingStream(pb, pts, startW, endW, t = 0, opts = {}) {
  const { waterDeep = '#2e8ca6', waterMid = '#58bfd1', foamHex = '#eef9ff', bankHex = '#234a40' } = opts;
  const segs = 48;
  for (let i = 0; i < segs; i++) {
    const f = i / (segs - 1);
    const span = f * (pts.length - 1);
    const idx = Math.min(pts.length - 2, Math.floor(span));
    const lf = span - idx;
    const cx = lerp(pts[idx][0], pts[idx + 1][0], lf);
    const cy = lerp(pts[idx][1], pts[idx + 1][1], lf);
    const hw = lerp(startW, endW, f * f * 0.65 + f * 0.35) * 0.5;
    const ix = Math.round(cx), iy = Math.round(cy), r = Math.max(1, Math.round(hw));
    pb.rect(ix - r - 2, iy, (r + 2) * 2, 3, bankHex);
    pb.rect(ix - r, iy, r * 2, 3, waterDeep);
    pb.rect(ix - Math.max(1, Math.round(r * 0.72)), iy, Math.max(2, Math.round(r * 1.44)), 3, waterMid);
    const flow = ((f * 7.5 - t * 1.4) % 1 + 1) % 1;
    if (flow < 0.28) {
      const fx = ix + Math.round((flow - 0.14) * r * 1.8);
      pb.rect(fx - Math.max(1, Math.round(r * 0.3)), iy, Math.max(2, Math.round(r * 0.6)), 1, foamHex);
    }
  }
}

// 4-tone hue-shifted sculpted foliage puff (never cheap circles!)
export function drawSculptedFoliage(pb, cx, cy, rx, ry, pal = {}, seed = 10) {
  const { deep = '#183b36', shadow = '#265c42', mid = '#458f48', light = '#80c44b', rim = '#c4e66c' } = pal;
  const x0 = Math.max(0, Math.floor(cx - rx - 3)), x1 = Math.min(pb.w - 1, Math.ceil(cx + rx + 3));
  const y0 = Math.max(0, Math.floor(cy - ry - 3)), y1 = Math.min(pb.h - 1, Math.ceil(cy + ry + 3));
  for (let py = y0; py <= y1; py++) {
    for (let px = x0; px <= x1; px++) {
      const nx = (px - cx) / Math.max(1, rx);
      const ny = (py - cy) / Math.max(1, ry);
      const ang = Math.atan2(ny, nx);
      const lobe = 0.84 + 0.22 * Math.sin(ang * 5 + seed) + 0.14 * valueNoise2d(px * 0.32, py * 0.32, seed);
      const d = Math.hypot(nx, ny) / lobe;
      if (d > 1.0) continue;
      const leafTex = valueNoise2d(px * 0.40, py * 0.40, seed + 7);
      const litVal = -nx * 0.42 - ny * 0.62 + (leafTex - 0.5) * 0.58;
      if (d > 0.88 && ny > 0.18) pb.setPx(px, py, deep);
      else if (litVal > 0.42) pb.setPx(px, py, rim);
      else if (litVal > 0.14) pb.setPx(px, py, light);
      else if (litVal > -0.18) pb.setPx(px, py, mid);
      else if (litVal > -0.46) pb.setPx(px, py, shadow);
      else pb.setPx(px, py, deep);
    }
  }
}

export function drawCoastalPine(pb, baseX, baseY, scale = 1.0, seed = 11, flip = 1, palOverride = null) {
  pb.castEllipseShadow(baseX + flip * 10 * scale, baseY + 3 * scale, 30 * scale, 9 * scale, '#2e4552', 0.44);
  const trunkPts = [
    [baseX, baseY],
    [baseX - flip * 5 * scale, baseY - 12 * scale],
    [baseX - flip * 9 * scale, baseY - 25 * scale],
    [baseX - flip * 3 * scale, baseY - 38 * scale],
    [baseX + flip * 4 * scale, baseY - 49 * scale],
  ];
  for (let i = 0; i < trunkPts.length - 1; i++) {
    const [ax, ay] = trunkPts[i], [bx, by] = trunkPts[i + 1];
    const r = Math.max(1.2, (3.8 - i * 0.6) * scale);
    pb.thickLine(ax, ay, bx, by, r + 0.7, '#2b1b16');
    pb.thickLine(ax, ay, bx, by, r, '#5e3c28');
    pb.line(ax - 1, ay, bx - 1, by, '#8c6142');
  }
  pb.thickLine(baseX - flip * 8 * scale, baseY - 24 * scale, baseX - flip * 24 * scale, baseY - 31 * scale, 1.6 * scale, '#3b241a');
  pb.thickLine(baseX - flip * 3 * scale, baseY - 36 * scale, baseX + flip * 21 * scale, baseY - 41 * scale, 1.5 * scale, '#3b241a');
  drawGrassTuft(pb, baseX - 5 * scale, baseY + 1, '#3b6e3c', '#74ad4a', 1);
  drawGrassTuft(pb, baseX + 5 * scale, baseY + 2, '#2d5738', '#5e9643', 2);

  const pal = palOverride || { deep: '#173836', shadow: '#245842', mid: '#3f8a48', light: '#76bf49', rim: '#b6de64' };
  const clusters = [
    [-25 * flip, -32, 16, 7.5], [-14 * flip, -36, 15, 7.5], [20 * flip, -42, 18, 8.0],
    [4 * flip, -45, 17, 8.5], [-12 * flip, -48, 16, 8.0], [10 * flip, -54, 15, 7.5], [-2 * flip, -57, 14, 7.0],
  ];
  for (let i = 0; i < clusters.length; i++) {
    const [dx, dy, rx, ry] = clusters[i];
    drawSculptedFoliage(pb, baseX + dx * scale, baseY + dy * scale, rx * scale, ry * scale, pal, seed + i * 19);
  }
}

export function drawSculptedRock(pb, cx, cy, rx, ry, seed = 3, withMoss = true) {
  pb.castEllipseShadow(cx + rx * 0.25, cy + ry * 0.45, rx * 1.15, ry * 0.55, '#2b404f', 0.42);
  const x0 = Math.max(0, Math.floor(cx - rx - 2)), x1 = Math.min(pb.w - 1, Math.ceil(cx + rx + 2));
  const y0 = Math.max(0, Math.floor(cy - ry - 2)), y1 = Math.min(pb.h - 1, Math.ceil(cy + ry + 2));
  for (let py = y0; py <= y1; py++) {
    for (let px = x0; px <= x1; px++) {
      const nx = (px - cx) / Math.max(1, rx);
      const ny = (py - cy) / Math.max(1, ry);
      const jag = 0.85 + 0.2 * Math.sin(Math.atan2(ny, nx) * 4 + seed) + 0.1 * valueNoise2d(px * 0.35, py * 0.35, seed);
      const d = Math.hypot(nx, ny * (ny > 0 ? 1.3 : 0.95)) / jag;
      if (d > 1.0) continue;
      if (d > 0.88) pb.setPx(px, py, '#38444d');
      else if (withMoss && ny < -0.25 && valueNoise2d(px * 0.3, py * 0.3, seed + 5) > 0.42) pb.setPx(px, py, nx < 0 ? '#78b058' : '#4a8048');
      else if (nx * 0.5 + ny * 0.8 < -0.22) pb.setPx(px, py, '#b8c4c9');
      else if (nx * 0.5 + ny * 0.8 < 0.24) pb.setPx(px, py, '#84939c');
      else pb.setPx(px, py, '#566470');
    }
  }
}

export function drawGrassTuft(pb, x, y, darkHex = '#3b6642', lightHex = '#7cb356', seed = 1, wind = 0) {
  const ix = Math.round(x), iy = Math.round(y), w = Math.round(wind);
  pb.line(ix, iy, ix - 2 + w, iy - 4 - (seed % 2), darkHex);
  pb.line(ix, iy, ix + w, iy - 5 - ((seed + 1) % 2), lightHex);
  pb.line(ix, iy, ix + 2 + w, iy - 3 - (seed % 2), darkHex);
}

export function drawWildflower(pb, x, y, petalHex = '#fff8e8', centerHex = '#f5c742', stemHex = '#487846', wind = 0) {
  const ix = Math.round(x), iy = Math.round(y), wx = Math.round(wind);
  pb.line(ix, iy, ix + wx, iy - 3, stemHex);
  const fx = ix + wx, fy = iy - 4;
  pb.setPx(fx, fy - 1, petalHex); pb.setPx(fx - 1, fy, petalHex);
  pb.setPx(fx + 1, fy, petalHex); pb.setPx(fx, fy + 1, petalHex);
  pb.setPx(fx, fy, centerHex);
}

export function drawForegroundGrass(pb, t, baseY = Math.round(pb.h * 0.88), maxH = Math.round(pb.h * 0.14), pal = {}) {
  const { back = '#3c5749', mid = '#2c423a', front = '#1e2e2b', tip = '#e6c873' } = pal;
  const layers = [
    { yOff: -4, hScale: 0.72, col: back, freq: 0.026, seed: 101, windMul: 0.7 },
    { yOff: 5,  hScale: 0.85, col: mid,  freq: 0.038, seed: 202, windMul: 1.0 },
    { yOff: 14, hScale: 1.0,  col: front, freq: 0.052, seed: 303, windMul: 1.3 },
  ];
  for (let li = 0; li < layers.length; li++) {
    const L = layers[li];
    for (let px = 0; px < pb.w; px++) {
      const edgeLift = Math.pow(Math.abs((px / pb.w) * 2 - 1), 1.8) * 14;
      const hill = fbm1d(px * L.freq, L.seed, 3) * maxH * L.hScale;
      const spike = hash2d(px, L.seed) > 0.52 ? hash2d(px, L.seed + 9) * 10 : 0;
      const topY = Math.round(baseY + L.yOff - hill * 0.55 - edgeLift - spike);
      const lean = Math.round(Math.sin(t * 2.2 + px * 0.035 + li) * 2.2 * L.windMul);
      for (let py = Math.max(0, topY + 6); py < pb.h; py++) pb.setPx(px, py, L.col);
      if (topY < pb.h) {
        pb.line(px, Math.min(pb.h - 1, topY + 7), px + lean, Math.max(0, topY), L.col);
        if (li === 0 && hash2d(px, 777) > 0.86) {
          pb.setPx(px + lean, Math.max(0, topY), tip);
          pb.setPx(px + lean, Math.max(0, topY + 1), tip);
        }
      }
    }
  }
}

export function drawCobblePath(pb, pathCenterFn, halfWidthFn, y0, y1, seed = 41) {
  for (let py = y0; py <= y1; py++) {
    const cx = pathCenterFn(py), hw = halfWidthFn(py);
    for (let px = Math.floor(cx - hw); px <= Math.ceil(cx + hw); px++) {
      if (px < 0 || px >= pb.w) continue;
      pb.setPx(px, py, hash2d(px, py) > 0.55 ? '#c7ba9d' : '#b3a486');
    }
  }
  for (let py = y0 + 2; py < y1 - 1; py += 5) {
    const cx = pathCenterFn(py), hw = halfWidthFn(py);
    for (let dx = -hw + 3; dx < hw - 2; dx += 7) {
      const h = hash2d(Math.round(cx + dx), py + seed);
      if (h < 0.2) continue;
      const sx = cx + dx + (h - 0.5) * 4;
      const sy = py + (hash2d(py, Math.round(dx) + seed) - 0.5) * 3;
      const rx = 2.2 + hash2d(Math.round(sx), py) * 1.8;
      const ry = 1.4 + hash2d(py, Math.round(sx)) * 0.9;
      const tone = hash2d(Math.round(sx) * 3, py * 5);
      const topC = tone > 0.6 ? '#ebe5d5' : tone > 0.3 ? '#dbd2be' : '#cfc5b0';
      pb.ellipse(sx, sy + 0.6, rx, ry, '#8a8274');
      pb.ellipse(sx - 0.3, sy - 0.2, rx * 0.92, ry * 0.85, topC);
    }
  }
}

// Plane 6: Extreme foreground overhanging tree trunk, vines & warm corner fairy lights
export function drawOverhangingTreeFrame(pb, side = 'left', t = 0, opts = {}) {
  const {
    trunkDark = '#291b1e', trunkMid = '#4a3130',
    leafDeep = '#1a3833', leafMid = '#326946', leafLit = '#6cb054',
    vines = true, fairyLights = true,
  } = opts;
  const isL = side === 'left';
  const tw = Math.round(pb.w * 0.046);
  const tx = isL ? 0 : pb.w - tw;
  pb.rect(tx, 24, tw, pb.h - 24, trunkDark);
  pb.rect(isL ? tw - 7 : tx + 2, 26, 5, pb.h - 26, trunkMid);
  const boughLen = Math.round(pb.w * 0.28);
  const xStart = isL ? 0 : pb.w - boughLen;
  const fPal = { deep: leafDeep, shadow: leafDeep, mid: leafMid, light: leafLit, rim: '#9fd474' };
  for (let i = 0; i < 5; i++) {
    const cx = isL ? 12 + i * Math.round(boughLen / 5) : pb.w - 12 - i * Math.round(boughLen / 5);
    const cy = 10 + (i % 2) * 7 + Math.round(i * 1.4);
    drawSculptedFoliage(pb, cx, cy, 22 - i * 1.5, 11 - i * 0.5, fPal, 61 + i * 13);
  }
  if (vines) {
    for (let v = 0; v < 5; v++) {
      const vx = xStart + 18 + v * Math.round((boughLen - 24) / 5);
      const vLen = 18 + (v % 3) * 10;
      const sw = Math.round(Math.sin(t * 2.1 + v * 1.3) * 2.2);
      pb.line(vx, 22, vx + sw, 22 + vLen, leafMid);
    }
  }
  if (fairyLights) {
    const yBase = pb.h - 10;
    for (let k = 0; k < 5; k++) {
      const fx = isL ? 18 + k * 24 : pb.w - 18 - k * 24;
      const fy = yBase - Math.round(Math.sin((k / 4) * Math.PI) * 10);
      pb.line(fx - 12, fy + 2, fx + 12, fy - 1, trunkDark);
      pb.blendRect(fx - 1, fy - 1, 3, 3, '#ffcf70', 0.45);
      pb.setPx(fx, fy, '#fff7d6');
    }
  }
}

// ===== Niwa 2.5D Isometric Floating Diorama Primitives =====

export function isoProject(u, v, z = 0, originX = 240, originY = 76, tileW = 28, tileH = 14) {
  return [
    Math.round(originX + (u - v) * (tileW * 0.5)),
    Math.round(originY + (u + v) * (tileH * 0.5) - z),
  ];
}

// Rich organic 2.5D isometric diorama island (sculpted jagged cliff + grass overhang lip + sun/shade meadow + wildflowers + cobble trail)
export function drawIsoDioramaIsland(pb, originX = 240, originY = 58, cols = 10, rows = 10, tileW = 34, tileH = 17, opts = {}) {
  const {
    cliffH = 44, seed = 23,
    grassDeep = '#2e573b', grassDark = '#3f6e44', grassMid = '#588c4f', grassLit = '#7cb359', grassSun = '#9bc963',
    cliffLeft = '#5c6670', cliffRight = '#3e4754', cliffHi = '#8d9ca8',
    flowers = ['#fff9e6', '#ffe38a', '#f2a2b0', '#cde6ff'],
    drawPath = true,
    waterfall = false,
    t = 0,
  } = opts;
  const pTop   = isoProject(0, 0, 0, originX, originY, tileW, tileH);
  const pRight = isoProject(cols, 0, 0, originX, originY, tileW, tileH);
  const pBot   = isoProject(cols, rows, 0, originX, originY, tileW, tileH);
  const pLeft  = isoProject(0, rows, 0, originX, originY, tileW, tileH);

  // Layered jagged limestone cliff cutaway with natural crevices and sunlit top strata
  const drawCliffFace = (a, b, baseCol, shadeCol, deepCol) => {
    const steps = 26;
    for (let i = 0; i < steps; i++) {
      const f0 = i / steps, f1 = (i + 1) / steps;
      const x0 = Math.round(lerp(a[0], b[0], f0)), y0 = Math.round(lerp(a[1], b[1], f0));
      const x1 = Math.round(lerp(a[0], b[0], f1)), y1 = Math.round(lerp(a[1], b[1], f1));
      const jag = Math.round((fbm1d(i * 0.35, seed, 3) - 0.35) * 24 + (hash2d(i, seed + 5) - 0.5) * 10);
      const h = Math.max(14, cliffH + jag);
      const col = i % 4 === 0 ? deepCol : (i % 2 === 0 ? shadeCol : baseCol);
      pb.fillPoly([[x0, y0], [x1, y1], [x1, y1 + h], [x0, y0 + h]], col);
      // Horizontal rock strata ledge & sunlit rim
      pb.line(x0, y0 + 2, x1, y1 + 2, cliffHi);
      pb.line(x0, y0 + 3, x1, y1 + 3, '#2d4f38'); // overhanging turf lip shadow
      if (h > 22) pb.line(x0, y0 + Math.round(h * 0.48), x1, y1 + Math.round(h * 0.48), deepCol);
    }
  };
  drawCliffFace(pLeft, pBot, cliffLeft, '#4b5561', '#363f4a');
  drawCliffFace(pBot, pRight, cliffRight, '#2f3742', '#232a33');

  // Optional cascading cliffside waterfall spilling off the left-front rock face into mist!
  if (waterfall) {
    const wfA = isoProject(cols * 0.34, rows, 0, originX, originY, tileW, tileH);
    const wfB = isoProject(cols * 0.48, rows, 0, originX, originY, tileW, tileH);
    const wx0 = Math.min(wfA[0], wfB[0]), wx1 = Math.max(wfA[0], wfB[0]);
    const wyTop = Math.min(wfA[1], wfB[1]);
    for (let px = wx0; px <= wx1; px++) {
      const edge = (px === wx0 || px === wx1);
      for (let py = wyTop; py < Math.min(pb.h, wyTop + cliffH + 26); py++) {
        const streak = hash2d(px, Math.floor(py - t * 28));
        const col = edge ? '#d9f4ff' : (streak > 0.72 ? '#f0fcff' : streak > 0.38 ? '#8fd8ed' : '#58adc9');
        pb.setPx(px, py, col);
      }
    }
  }

  // Top isometric meadow diamond with diagonal sunlight/shadow bands, organic grass overhang & dense wildflowers
  const minX = Math.max(0, pLeft[0] - 4), maxX = Math.min(pb.w - 1, pRight[0] + 4);
  const minY = Math.max(0, pTop[1] - 4),  maxY = Math.min(pb.h - 1, pBot[1] + 4);
  const hw = tileW * 0.5, hh = tileH * 0.5;
  for (let py = minY; py <= maxY; py++) {
    for (let px = minX; px <= maxX; px++) {
      const dx = px - originX, dy = py - originY;
      const u = (dx / hw + dy / hh) * 0.5;
      const v = (dy / hh - dx / hw) * 0.5;
      const edgeNoise = (fbm2d(px * 0.08, py * 0.08, seed + 9, 2) - 0.5) * 0.24;
      if (u < edgeNoise || u > cols + edgeNoise || v < edgeNoise || v > rows + edgeNoise) continue;

      if (drawPath) {
        const pathDist = Math.abs(v - (rows * 0.56 + Math.sin(u * 0.75) * 0.9));
        if (pathDist < 0.44) {
          const pTone = hash2d(px, py) > 0.62 ? '#e0cfa8' : hash2d(px, py) > 0.28 ? '#c9b38a' : '#ad956e';
          pb.setPx(px, py, pTone);
          continue;
        }
      }

      const n = fbm2d(px * 0.045, py * 0.045, seed, 3);
      const sunBand = Math.sin((u - v) * 0.45 + 0.6) * 0.22;
      const val = n + sunBand;
      let col = val > 0.68 ? grassSun : val > 0.52 ? grassLit : val > 0.36 ? grassMid : val > 0.22 ? grassDark : grassDeep;
      // Crisp sunlit lip on front cliff rim
      if (u > cols - 0.22 || v > rows - 0.22) col = val > 0.45 ? grassLit : grassDark;
      pb.setPx(px, py, col);

      const h = hash2d(px * 3 + 1, py * 5 + seed);
      if (h > 0.962) pb.setPx(px, py, flowers[(px + py) % flowers.length]);
    }
  }
}

// Upgraded Niwa-style isometric tiled-roof house (stone base + timber wainscot + warm mullion windows + projecting eaves + silver ridge)
export function drawIsoTiledHouse(pb, cx, cy, w = 44, d = 26, wallH = 22, opts = {}) {
  const {
    wallLit = '#ede6d8', wallShade = '#bfbab0', wainscot = '#3a2c29', woodDark = '#291e1c',
    roofDark = '#262d3b', roofMid = '#3c4657', ridgeHi = '#b6c7db', warmGlow = '#ffd275',
  } = opts;
  const hw = Math.round(w * 0.5), hd = Math.round(d * 0.5);
  const roofH = Math.round(wallH * 0.78);
  const wainH = Math.round(wallH * 0.36);

  // Broad cool shadow + stone plinth foundation
  pb.castEllipseShadow(cx + 5, cy + 5, hw + 9, hd + 4, '#1b2b27', 0.48);
  pb.fillPoly([[cx - hw - 2, cy + 1], [cx, cy + hd + 2], [cx + hw + 2, cy + 1], [cx, cy - hd + 1]], '#69727d');

  // Plaster upper walls
  pb.fillPoly([[cx - hw, cy - wallH], [cx, cy - wallH + hd], [cx, cy + hd], [cx - hw, cy]], wallLit);
  pb.fillPoly([[cx, cy - wallH + hd], [cx + hw, cy - wallH], [cx + hw, cy], [cx, cy + hd]], wallShade);
  // Dark timber wainscot lower band (authentic kura / machiya detail!)
  pb.fillPoly([[cx - hw, cy - wainH], [cx, cy - wainH + hd], [cx, cy + hd], [cx - hw, cy]], wainscot);
  pb.fillPoly([[cx, cy - wainH + hd], [cx + hw, cy - wainH], [cx + hw, cy], [cx, cy + hd]], woodDark);

  // Corner timber posts & under-eave shadow band
  pb.line(cx - hw, cy - wallH, cx - hw, cy, woodDark);
  pb.line(cx, cy - wallH + hd, cx, cy + hd, woodDark);
  pb.line(cx + hw, cy - wallH, cx + hw, cy, woodDark);
  pb.line(cx - hw, cy, cx, cy + hd, woodDark);
  pb.line(cx, cy + hd, cx + hw, cy, woodDark);

  // Warm glowing doorway + shoji window on left sunlit facade
  const dx0 = cx - Math.round(hw * 0.72), dx1 = cx - Math.round(hw * 0.38);
  pb.fillPoly([[dx0, cy - 11], [dx1, cy - 11 + Math.round(hd * 0.34)], [dx1, cy + Math.round(hd * 0.34)], [dx0, cy]], warmGlow);
  // Second small glowing window on right shadowed wall
  const wx0 = cx + Math.round(hw * 0.24), wx1 = cx + Math.round(hw * 0.62);
  pb.fillPoly([[wx0, cy - 13 + Math.round(hd * 0.4)], [wx1, cy - 13 + Math.round(hd * 0.1)], [wx1, cy - 6 + Math.round(hd * 0.1)], [wx0, cy - 6 + Math.round(hd * 0.4)]], '#ffca6b');
  applyAdditiveBloom(pb, cx - Math.round(hw * 0.52), cy - 3, 18, warmGlow, 0.36);
  applyAdditiveBloom(pb, cx + Math.round(hw * 0.42), cy - 8, 12, warmGlow, 0.25);

  // Projecting dark-tiled gabled roof + parallel tile ribs + bright silver top ridge
  const peakL = [cx - Math.round(hw * 0.58), cy - wallH - roofH];
  const peakR = [cx + Math.round(hw * 0.58), cy - wallH - roofH + Math.round(hd * 0.22)];
  pb.fillPoly([[cx - hw - 4, cy - wallH + 2], peakL, peakR, [cx + 2, cy - wallH + hd + 3]], roofMid);
  pb.fillPoly([peakR, [cx + hw + 4, cy - wallH + 2], [cx + 2, cy - wallH + hd + 3]], roofDark);
  for (let i = 1; i <= 6; i++) {
    const f = i / 7;
    pb.line(
      Math.round(lerp(peakL[0], peakR[0], f)), Math.round(lerp(peakL[1], peakR[1], f)),
      Math.round(lerp(cx - hw - 3, cx + 1, f)), Math.round(lerp(cy - wallH + 2, cy - wallH + hd + 2, f)),
      roofDark
    );
  }
  pb.line(peakL[0], peakL[1], peakR[0], peakR[1], ridgeHi);
  pb.line(cx - hw - 4, cy - wallH + 2, cx + 2, cy - wallH + hd + 3, '#687991'); // crisp eave edge
}

// Niwa-style isometric vegetable garden beds (plowed soil + tidy leafy crop rows + timber frame)
export function drawIsoGardenPlot(pb, cx, cy, w = 42, d = 22) {
  const hw = Math.round(w * 0.5), hd = Math.round(d * 0.5);
  pb.fillPoly([[cx, cy - hd], [cx + hw, cy], [cx, cy + hd], [cx - hw, cy]], '#6b4731');
  pb.line(cx, cy - hd, cx + hw, cy, '#4a2e1f');
  pb.line(cx + hw, cy, cx, cy + hd, '#4a2e1f');
  pb.line(cx, cy + hd, cx - hw, cy, '#4a2e1f');
  pb.line(cx - hw, cy, cx, cy - hd, '#4a2e1f');
  // 3 parallel isometric crop rows with lush green sprouts & tiny blossoms
  for (let r = 0; r < 3; r++) {
    const rf = (r + 0.5) / 3;
    const ax = lerp(cx - hw * 0.78, cx - hw * 0.12, rf);
    const ay = lerp(cy, cy + hd * 0.72, rf);
    const bx = lerp(cx + hw * 0.12, cx + hw * 0.78, rf);
    const by = lerp(cy - hd * 0.72, cy, rf);
    pb.thickLine(ax, ay, bx, by, 1.3, '#523424');
    for (let k = 0; k <= 6; k++) {
      const kf = k / 6;
      const sx = Math.round(lerp(ax, bx, kf));
      const sy = Math.round(lerp(ay, by, kf));
      pb.setPx(sx, sy - 1, '#589c46');
      pb.setPx(sx - 1, sy - 2, '#8ed468');
      pb.setPx(sx + 1, sy - 1, '#3b7339');
      if (k % 3 === 1) pb.setPx(sx, sy - 2, '#fff4c2');
    }
  }
}

// Niwa-style isometric turquoise pond with mossy rim & animated water shimmer
export function drawIsoPond(pb, cx, cy, rx = 24, ry = 12, t = 0) {
  pb.ellipse(cx, cy, rx + 2, ry + 1.5, '#3b6645');
  pb.ellipse(cx, cy, rx, ry, '#2f7a8f');
  pb.ellipse(cx, cy + 0.5, rx * 0.86, ry * 0.8, '#4fa9bd');
  pb.ellipse(cx - 2, cy - 1, rx * 0.52, ry * 0.45, '#78cce0');
  // Horizontal shimmering ripples & tiny lily pads
  for (let i = -2; i <= 2; i++) {
    const sy = Math.round(cy + i * 2.5);
    const sx = Math.round(cx + Math.sin(t * 2.8 + i * 1.7) * 4);
    pb.rect(sx - 4, sy, 8, 1, '#d9f8ff');
  }
  pb.ellipse(cx + rx * 0.35, cy + ry * 0.25, 3, 1.5, '#4b8f4c');
  pb.setPx(cx + rx * 0.35, cy + ry * 0.2, '#ffd4e3');
}

// Cozy wooden courtyard archway / torii gate with glowing stone lanterns
export function drawIsoGate(pb, cx, cy, scale = 1.0) {
  const s = scale;
  pb.castEllipseShadow(cx + 4 * s, cy + 2 * s, 14 * s, 5 * s, '#1f332c', 0.42);
  // Two timber pillars
  pb.rect(cx - 9 * s, cy - 18 * s, 3 * s, 19 * s, '#6b3a2e');
  pb.rect(cx + 6 * s, cy - 14 * s, 3 * s, 19 * s, '#522a22');
  // Double slanted lintel beams
  pb.thickLine(cx - 13 * s, cy - 19 * s, cx + 12 * s, cy - 13 * s, 1.6 * s, '#362221');
  pb.thickLine(cx - 12 * s, cy - 18 * s, cx + 11 * s, cy - 12 * s, 1.1 * s, '#8c4435');
  pb.line(cx - 10 * s, cy - 14 * s, cx + 9 * s, cy - 9 * s, '#6b3a2e');
  // Tiny warm lantern hanging from gate center
  pb.rect(cx - 1, cy - 12 * s, 3, 4, '#ffe18f');
  applyAdditiveBloom(pb, cx, cy - 10 * s, 10 * s, '#ffb84d', 0.38);
}

// Isometric Niwa-style hero sakura / blossom tree with broad cool ground shadow pool
export function drawIsoSakuraTree(pb, baseX, baseY, scale = 1.0, seed = 41, palOverride = null) {
  pb.castEllipseShadow(baseX + 8 * scale, baseY + 4 * scale, 22 * scale, 10 * scale, '#1e3830', 0.50);
  pb.thickLine(baseX, baseY + 1, baseX - 2 * scale, baseY - 14 * scale, 2.8 * scale, '#3b2422');
  pb.line(baseX - 1 * scale, baseY - 1, baseX - 2 * scale, baseY - 13 * scale, '#734a40');
  pb.thickLine(baseX - 1 * scale, baseY - 10 * scale, baseX - 9 * scale, baseY - 16 * scale, 1.4 * scale, '#3b2422');
  pb.thickLine(baseX - 1 * scale, baseY - 11 * scale, baseX + 8 * scale, baseY - 17 * scale, 1.3 * scale, '#3b2422');
  const pal = palOverride || { deep: '#634469', shadow: '#9c6588', mid: '#d692ad', light: '#f5c4d4', rim: '#fff0f5' };
  drawSculptedFoliage(pb, baseX - 10 * scale, baseY - 17 * scale, 13 * scale, 8 * scale, pal, seed);
  drawSculptedFoliage(pb, baseX + 9 * scale, baseY - 18 * scale, 12 * scale, 8 * scale, pal, seed + 5);
  drawSculptedFoliage(pb, baseX - 1 * scale, baseY - 24 * scale, 15 * scale, 9.5 * scale, pal, seed + 11);
}
