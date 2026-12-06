// Personal Story Pixel MV — 手绘插画级像素场景组件库（对标独立像素动画质感）
// 包含：8 套高级精选色板、色相偏移描边工具、三色阶砖墙、分层天际线、质感陨石坑月亮、
// 十字星辉、三层柔彩云、风丝云缕、发光小彩灯串、斜向银河星尘、悬浮溶解拍立得、径向抖动复古时钟。

import { W, H, hash2d, clamp, lerp, hexToU32 } from './engine.js';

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
    sky: ['#141530', '#23284d', '#353d69', '#4c5787'],
    groundTop: '#202642', groundBot: '#13162b', outline: '#16182e',
  },
  cozyWarm: {
    wallTop: '#4a354d', wallBot: '#36253b', woodBase: '#7d5642', woodDark: '#573a2b', woodHi: '#996b52', lampGlow: '#ffe294', outline: '#332026',
  },
  coastalMint: {
    sky: ['#6aa6e8', '#99cbf5', '#cce8fc', '#f7eee4'],
    cloudTop: '#ffffff', cloudMid: '#edf6ff', cloudBot: '#c7ddf2', outline: '#2b3d54',
  },
  cosmicVoid: {
    sky: ['#08071a', '#131033', '#231b4f', '#362969'],
    nebulaA: '#6b4899', nebulaB: '#4a85a8', outline: '#14102b',
  },
};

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
      const col = rnd > 0.76 ? hiHex : baseHex;
      pb.rect(rx, by, rw, rh, col);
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

export function drawStarfield(pb, t, x0, y0, w, h, count = 65, crossRatio = 0.12, seed = 101) {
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

export function drawCraterMoon(pb, cx, cy, r = 13, glowAlpha = 0.24) {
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

export function drawDreamyCloud(pb, cx, cy, scale = 1.0, topHex = '#fffcff', midHex = '#fae8f4', botHex = '#dfcae8') {
  const x = Math.round(cx), y = Math.round(cy), s = scale;
  const puffs = [
    { dx: -11, dy: 2, r: 6 }, { dx: -4, dy: -3, r: 8 },
    { dx: 5, dy: -2, r: 7 },  { dx: 12, dy: 2, r: 5.5 },
  ];
  for (const p of puffs) pb.circle(x + p.dx * s, y + (p.dy + 2) * s, p.r * s, botHex);
  pb.rect(x - 14 * s, y + 2 * s, 29 * s, 5 * s, botHex);
  for (const p of puffs) pb.circle(x + p.dx * s, y + (p.dy + 0.8) * s, (p.r - 0.5) * s, midHex);
  pb.rect(x - 13 * s, y + 1 * s, 27 * s, 4 * s, midHex);
  for (const p of puffs) pb.circle(x + p.dx * s, y + (p.dy - 0.6) * s, (p.r - 1.5) * s, topHex);
}

export function drawSkyWisps(pb, t, yMin = 14, yMax = 88, count = 7, speed = 8) {
  for (let i = 0; i < count; i++) {
    const len = 14 + Math.floor(hash2d(i, 411) * 24);
    const wy = yMin + Math.floor(hash2d(i, 412) * (yMax - yMin));
    const wx = ((hash2d(i, 413) * (W + 40) - t * (speed + (i % 3) * 3)) % (W + 40) + (W + 40)) % (W + 40) - 20;
    pb.blendRect(wx, wy, len, 1, '#ffffff', 0.34);
    pb.blendRect(wx + 4, wy + 1, Math.max(4, len - 8), 1, '#fff2fa', 0.18);
  }
}

export function drawSkylineSilhouette(pb, scrollX, groundY, opts = {}) {
  const {
    seed = 77, fillHex = '#24183b', rimHex = '#6c5085', winHex = '#ffe294',
    minH = 14, maxH = 44, stepW = 22, winRate = 0.28, includeClockTower = false,
  } = opts;
  const startIdx = Math.floor(scrollX / stepW) - 1;
  const count = Math.ceil(W / stepW) + 3;
  for (let k = 0; k < count; k++) {
    const i = startIdx + k;
    const bx = Math.round(i * stepW - scrollX);
    const bw = stepW - 1 + Math.floor(hash2d(i, seed) * 5);
    const bh = minH + Math.floor(hash2d(i, seed + 1) * (maxH - minH));
    const by = groundY - bh;
    pb.rect(bx, by, bw, bh, fillHex);
    pb.rect(bx, by, bw, 1, rimHex);
    if (hash2d(i, seed + 2) > 0.55) {
      const ph = 5 + Math.floor(hash2d(i, seed + 3) * 5);
      for (let r = 0; r < ph; r++) {
        const inset = Math.round((r / ph) * (bw * 0.45));
        pb.rect(bx + inset, by - r - 1, Math.max(2, bw - inset * 2), 1, fillHex);
      }
    }
    if (includeClockTower && i % 9 === 5) {
      const tx = bx + 4, tw = 14, th = bh + 22, ty = groundY - th;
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

export function drawFairyLights(pb, x0, x1, y, sag = 6, t = 0, bulbStep = 14) {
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
    pb.softGlow(x, cy + 2, 6, col, pulse);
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
      const edgeBias = dy / ph;
      if (dissolve > 0 && edgeBias > 1 - dissolve * 1.1) {
        if (((dx + dy) & 1) === 0 || hash2d(dx, dy) < dissolve) continue;
      }
      const inPhoto = dx >= 2 && dx < pw - 2 && dy >= 2 && dy < ph - 7;
      let col = '#f7f5fc';
      if (inPhoto) col = dy < 12 ? skyTint : grassTint;
      pb.setPx(px + dx, py + dy, hexToU32(col));
    }
  }
}
