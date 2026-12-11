// v3.0 丰满手绘光影组件套件（原生适配 320×180 引擎，零外部精灵依赖，可直接在任意场景 import 使用）
// 包含：多簇平底柔彩云 / 4 阶雕塑树冠 / 扭曲苍劲海滨古松 / 多面苔藓礁石 / 三瓣草簇 / 野花 / 底端风动前景暗草浪

import { hash2d, fbm1d, valueNoise2d } from './engine.js';

export function drawPainterlyCloudP(pb, cx, cy, rx, ry, pal = {}, seed = 1) {
  const { rim = '#fff3d6', lit = '#ffe4c4', shade = '#c9bad4' } = pal;
  const puffs = [
    [cx - rx * 0.42, cy + ry * 0.14, rx * 0.46, ry * 0.62],
    [cx - rx * 0.08, cy - ry * 0.12, rx * 0.52, ry * 0.88],
    [cx + rx * 0.34, cy + ry * 0.08, rx * 0.44, ry * 0.68],
    [cx, cy + ry * 0.22, rx * 0.88, ry * 0.38],
  ];
  const flatBot = Math.round(cy + ry * 0.38);
  const x0 = Math.max(0, Math.floor(cx - rx - 4));
  const x1 = Math.min(pb.w - 1, Math.ceil(cx + rx + 4));
  const y0 = Math.max(0, Math.floor(cy - ry - 4));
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
      const n = valueNoise2d(px * 0.22, py * 0.32, seed);
      if (py >= flatBot - 1 && n < 0.35) continue;
      const nx = (px - cx) / Math.max(1, rx);
      const litScore = ny * 1.15 - nx * 0.18 + (n - 0.5) * 0.32;
      pb.setPx(px, py, litScore > 0.16 ? rim : litScore > -0.14 ? lit : shade);
    }
  }
}

export function drawSculptedFoliageP(pb, cx, cy, rx, ry, pal = {}, seed = 10) {
  const {
    deep = '#183b36', shadow = '#265c42', mid = '#458f48', light = '#80c44b', rim = '#c4e66c',
  } = pal;
  const x0 = Math.max(0, Math.floor(cx - rx - 2));
  const x1 = Math.min(pb.w - 1, Math.ceil(cx + rx + 2));
  const y0 = Math.max(0, Math.floor(cy - ry - 2));
  const y1 = Math.min(pb.h - 1, Math.ceil(cy + ry + 2));
  for (let py = y0; py <= y1; py++) {
    for (let px = x0; px <= x1; px++) {
      const nx = (px - cx) / Math.max(1, rx);
      const ny = (py - cy) / Math.max(1, ry);
      const ang = Math.atan2(ny, nx);
      const lobe = 0.84 + 0.22 * Math.sin(ang * 5 + seed) + 0.14 * valueNoise2d(px * 0.42, py * 0.42, seed);
      const d = Math.hypot(nx, ny) / lobe;
      if (d > 1.0) continue;
      const leafTex = valueNoise2d(px * 0.52, py * 0.52, seed + 7);
      const litVal = -nx * 0.42 - ny * 0.62 + (leafTex - 0.5) * 0.58;
      if (d > 0.87 && ny > 0.18) pb.setPx(px, py, deep);
      else if (litVal > 0.42) pb.setPx(px, py, rim);
      else if (litVal > 0.14) pb.setPx(px, py, light);
      else if (litVal > -0.18) pb.setPx(px, py, mid);
      else if (litVal > -0.46) pb.setPx(px, py, shadow);
      else pb.setPx(px, py, deep);
    }
  }
}

export function drawCoastalPineP(pb, baseX, baseY, scale = 1.0, seed = 11, flip = 1, palOverride = null) {
  pb.castEllipseShadow(baseX + flip * 7 * scale, baseY + 2 * scale, 22 * scale, 7 * scale, '#2e4552', 0.44);
  const trunkPts = [
    [baseX, baseY],
    [baseX - flip * 3.5 * scale, baseY - 8 * scale],
    [baseX - flip * 6 * scale, baseY - 17 * scale],
    [baseX - flip * 2 * scale, baseY - 26 * scale],
    [baseX + flip * 3 * scale, baseY - 33 * scale],
  ];
  for (let i = 0; i < trunkPts.length - 1; i++) {
    const [ax, ay] = trunkPts[i], [bx, by] = trunkPts[i + 1];
    const r = Math.max(1.0, (2.6 - i * 0.42) * scale);
    pb.thickLine(ax, ay, bx, by, r + 0.6, '#2b1b16');
    pb.thickLine(ax, ay, bx, by, r, '#5e3c28');
    pb.line(ax - 1, ay, bx - 1, by, '#8c6142');
  }
  pb.thickLine(baseX - flip * 5 * scale, baseY - 16 * scale, baseX - flip * 17 * scale, baseY - 21 * scale, 1.2 * scale, '#3b241a');
  pb.thickLine(baseX - flip * 2 * scale, baseY - 24 * scale, baseX + flip * 15 * scale, baseY - 27 * scale, 1.1 * scale, '#3b241a');
  const pal = palOverride || { deep: '#173836', shadow: '#245842', mid: '#3f8a48', light: '#76bf49', rim: '#b6de64' };
  const clusters = [
    [-17 * flip, -21, 11, 5.2],
    [-9 * flip, -24, 10, 5.2],
    [14 * flip, -28, 12, 5.5],
    [3 * flip, -30, 11.5, 5.8],
    [-8 * flip, -32, 11, 5.4],
    [7 * flip, -36, 10, 5.2],
    [-1 * flip, -38, 9.5, 4.8],
  ];
  for (let i = 0; i < clusters.length; i++) {
    const [dx, dy, rx, ry] = clusters[i];
    drawSculptedFoliageP(pb, baseX + dx * scale, baseY + dy * scale, rx * scale, ry * scale, pal, seed + i * 19);
  }
}

export function drawSculptedRockP(pb, cx, cy, rx, ry, seed = 3, withMoss = true) {
  pb.castEllipseShadow(cx + rx * 0.25, cy + ry * 0.45, rx * 1.15, ry * 0.55, '#2b404f', 0.42);
  const x0 = Math.max(0, Math.floor(cx - rx - 2));
  const x1 = Math.min(pb.w - 1, Math.ceil(cx + rx + 2));
  const y0 = Math.max(0, Math.floor(cy - ry - 2));
  const y1 = Math.min(pb.h - 1, Math.ceil(cy + ry + 2));
  for (let py = y0; py <= y1; py++) {
    for (let px = x0; px <= x1; px++) {
      const nx = (px - cx) / Math.max(1, rx);
      const ny = (py - cy) / Math.max(1, ry);
      const jag = 0.85 + 0.2 * Math.sin(Math.atan2(ny, nx) * 4 + seed) + 0.1 * valueNoise2d(px * 0.5, py * 0.5, seed);
      const d = Math.hypot(nx, ny * (ny > 0 ? 1.3 : 0.95)) / jag;
      if (d > 1.0) continue;
      if (d > 0.86) pb.setPx(px, py, '#38444d');
      else if (withMoss && ny < -0.22 && valueNoise2d(px * 0.45, py * 0.45, seed + 5) > 0.42) {
        pb.setPx(px, py, nx < 0 ? '#78b058' : '#4a8048');
      } else if (nx * 0.5 + ny * 0.8 < -0.20) pb.setPx(px, py, '#b8c4c9');
      else if (nx * 0.5 + ny * 0.8 < 0.24) pb.setPx(px, py, '#84939c');
      else pb.setPx(px, py, '#566470');
    }
  }
}

export function drawGrassTuftP(pb, x, y, darkHex = '#3b6642', lightHex = '#7cb356', seed = 1, wind = 0) {
  const ix = Math.round(x), iy = Math.round(y), w = Math.round(wind);
  pb.line(ix, iy, ix - 2 + w, iy - 3 - (seed % 2), darkHex);
  pb.line(ix, iy, ix + w, iy - 4 - ((seed + 1) % 2), lightHex);
  pb.line(ix, iy, ix + 2 + w, iy - 2 - (seed % 2), darkHex);
}

export function drawWildflowerP(pb, x, y, petalHex = '#fff8e8', centerHex = '#f5c742', stemHex = '#487846', wind = 0) {
  const ix = Math.round(x), iy = Math.round(y), wx = Math.round(wind);
  pb.line(ix, iy, ix + wx, iy - 2, stemHex);
  const fx = ix + wx, fy = iy - 3;
  pb.setPx(fx, fy - 1, petalHex); pb.setPx(fx - 1, fy, petalHex);
  pb.setPx(fx + 1, fy, petalHex); pb.setPx(fx, fy + 1, petalHex);
  pb.setPx(fx, fy, centerHex);
}

export function drawForegroundGrassP(pb, t, baseY = 160, maxH = 22, pal = {}) {
  const { back = '#3c5749', mid = '#2c423a', front = '#1e2e2b', tip = '#e6c873' } = pal;
  const layers = [
    { yOff: -3, hScale: 0.72, col: back, freq: 0.036, seed: 101, windMul: 0.7 },
    { yOff: 3,  hScale: 0.85, col: mid,  freq: 0.052, seed: 202, windMul: 1.0 },
    { yOff: 9,  hScale: 1.0,  col: front, freq: 0.072, seed: 303, windMul: 1.2 },
  ];
  for (let li = 0; li < layers.length; li++) {
    const L = layers[li];
    for (let px = 0; px < pb.w; px++) {
      const edgeLift = Math.pow(Math.abs((px / pb.w) * 2 - 1), 1.8) * 9;
      const hill = fbm1d(px * L.freq, L.seed, 3) * maxH * L.hScale;
      const spike = hash2d(px, L.seed) > 0.52 ? hash2d(px, L.seed + 9) * 7 : 0;
      const topY = Math.round(baseY + L.yOff - hill * 0.55 - edgeLift - spike);
      const lean = Math.round(Math.sin(t * 2.2 + px * 0.05 + li) * 1.5 * L.windMul);
      for (let py = Math.max(0, topY + 4); py < pb.h; py++) pb.setPx(px, py, L.col);
      if (topY < pb.h) {
        pb.line(px, Math.min(pb.h - 1, topY + 5), px + lean, Math.max(0, topY), L.col);
        if (li === 0 && hash2d(px, 777) > 0.85) pb.setPx(px + lean, Math.max(0, topY), tip);
      }
    }
  }
}
