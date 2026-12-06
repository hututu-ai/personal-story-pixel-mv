// Personal Story Pixel MV — 黄金起手场景骨架（可直接运行验证 1080p 渲染！）
// 演示 3 个高分标杆场景模式：
//   Act 1 (0–10s) ：璀璨银河星穹里的孤独光点（抽象诗意开场，避免与街景撞景）
//   Act 2 (10–20s)：海边暮紫《La La Land》三段式编舞（丝绒 Bayer 天空 + 陨石坑月亮 + 灯串砖堤 + 复古路灯）
//   Act 3 (20–30s)：夕阳推镜头比耶 -> 复古拍立得无损吐纸显影大结局（pb.buf32.slice 零接缝裁剪！）

import { W, H, hash2d, lerp, smoothstep } from './engine.js';
import {
  PALETTES, outlinedBox, drawBrickWall, drawStarfield, drawCraterMoon,
  drawDreamyCloud, drawSkyWisps, drawFairyLights,
} from './scene_kit.js';
import {
  drawChibiChar, drawChibiBack, drawDancePartner,
  drawPixelHeart, drawMusicNote, drawPolaroidCamera,
} from './sprites.js';

function renderCosmicIntro(pb, t) {
  pb.ditherSky(0, H, PALETTES.cosmicVoid.sky, 12);
  pb.ditherDiagonalBand(160, 88, -0.42, 34, PALETTES.cosmicVoid.nebulaA, 0.45, H);
  pb.ditherDiagonalBand(175, 96, -0.42, 16, PALETTES.cosmicVoid.nebulaB, 0.28, H);
  drawStarfield(pb, t, 0, 0, W, H, 110, 0.16, 101);

  const zoomP = smoothstep((t - 5.2) / 3.8);
  const cx = 160, cy = 104;
  pb.ellipseOutline(cx, cy, lerp(62, 110, zoomP), lerp(18, 34, zoomP), '#4d417a');
  const dotR = lerp(2.2, 16, zoomP);
  pb.softGlow(cx, cy, dotR * 3.2, '#ffe8b8', 0.35);
  pb.ditherCircle(cx, cy, dotR, '#fff5d6', '#7b6ba8', 4);
}

function renderTwilightDance(pb, t) {
  const lt = t - 10.0;
  pb.ditherSky(0, 96, ['#161440', '#2b246b', '#52388a', '#8c559c', '#d184a3', '#f7be9e'], 12);
  pb.ditherDiagonalBand(180, 30, -0.28, 24, '#6e52a8', 0.44, 62);
  drawStarfield(pb, t, 0, 2, W, 62, 62, 0.18, 202);
  drawCraterMoon(pb, 272, 26, 11, 0.26);
  drawSkyWisps(pb, t, 16, 62, 6, 6);
  drawDreamyCloud(pb, 64 + Math.sin(lt * 0.3) * 3, 68, 0.95, '#ffdfe8', '#d699b8', '#996496');
  drawDreamyCloud(pb, 206 - Math.sin(lt * 0.25) * 3, 74, 0.85, '#ffe3e6', '#d192b3', '#8c5a8f');

  pb.ditherSky(96, 124, ['#9e5c8a', '#633c7a', '#35245c'], 10);
  for (let y = 99; y < 121; y += 4) {
    const w = Math.max(4, 22 - (y - 96) * 0.45);
    pb.rect(272 - w + Math.round(Math.sin(t * 2.8 + y) * 2), y, w * 2, 1, '#fff0c4');
  }
  pb.rect(0, 122 + (Math.sin(t * 2.6) > 0 ? 1 : 0), W, 2, '#f5e6ff');

  const promY = 124;
  drawBrickWall(pb, 0, promY, W, 11, '#4c3866', '#2b1e42', '#6e548c', 5, 12);
  pb.rect(0, promY, W, 2, '#9e82ba');
  drawFairyLights(pb, 6, W - 6, promY + 5, 3, t);
  pb.ditherRect(0, promY + 11, W, H - (promY + 11), '#52406b', '#2b2042', 5);

  const lampX = 256, lampBaseY = promY + 28;
  pb.rect(lampX - 1, lampBaseY - 76, 3, 76, '#1f1633');
  pb.rect(lampX - 11, lampBaseY - 77, 12, 2, '#1f1633');
  pb.softGlow(lampX - 10, lampBaseY - 70, 40, '#ffe18f', 0.36);
  pb.softBeam(lampX - 10, lampBaseY - 68, 160, lampBaseY + 2, 7, 46, '#ffd980', 0.18);
  outlinedBox(pb, lampX - 14, lampBaseY - 75, 9, 10, '#fff7cc', '#3b2847');

  const footY = promY + 30;
  let lx = 144, rx = 176, move = 'kick', lSide = -1, rSide = 1;
  if (lt < 3.5) {
    const slide = Math.sin(lt * 2.8) * 7;
    lx = 142 + slide; rx = 178 + slide; move = 'kick';
  } else if (lt < 6.5) {
    const ang = ((lt - 3.5) / 3.0) * Math.PI * 2;
    lx = 160 - Math.cos(ang) * 16; rx = 160 + Math.cos(ang) * 16;
    move = 'twirl'; lSide = lx <= rx ? -1 : 1; rSide = -lSide;
  } else {
    lx = 149; rx = 171; move = 'poster';
  }
  pb.softGlow(160, footY - 2, 44, '#ffe28f', 0.24);
  drawDancePartner(pb, lx, footY, 'long',  { move, side: lSide, t, facing: lSide < 0 ? 1 : -1, outfit: 'dress' });
  drawDancePartner(pb, rx, footY, 'short', { move, side: rSide, t: t + 0.08, facing: rSide > 0 ? -1 : 1, outfit: 'suit' });
  if (move === 'poster') drawPixelHeart(pb, 160, footY - 34 - Math.sin(t * 5) * 2, '#ff85b3');
  for (let i = 0; i < 6; i++) {
    const np = (lt * 0.45 + hash2d(i, 311)) % 1;
    drawMusicNote(pb, 104 + hash2d(i, 312) * 112 + Math.sin(t * 3 + i) * 8, footY - 14 - np * 88, i % 2 === 0 ? '#ffe875' : '#ff9ec2');
  }
}

function renderSunsetPolaroidFinale(pb, t) {
  const lt = t - 20.0;
  const flashT = 2.4;
  pb.ditherSky(0, H, PALETTES.sakuraSunset.sky, 12);
  drawStarfield(pb, t, 0, 0, W, 56, 40, 0.14, 404);

  if (lt < flashT) {
    const zoomP = smoothstep(lt / 1.8);
    const turnReady = lt > 1.05;
    const sunR = Math.round(lerp(15, 25, zoomP));
    pb.softGlow(160, Math.round(lerp(96, 86, zoomP)), sunR * 3, '#ffd485', 0.44);
    pb.ditherCircle(160, Math.round(lerp(96, 86, zoomP)), sunR, '#fff8d9', '#ffd499', 3);
    const seaY = Math.round(lerp(112, 118, zoomP));
    pb.ditherSky(seaY, 146, ['#824b75', '#543363', '#36234f'], 8);
    const groundY = Math.round(lerp(144, 150, zoomP));
    pb.ditherRect(0, groundY, W, H - groundY, '#e3b391', '#b88263', 4);
    if (!turnReady) {
      drawChibiBack(pb, 144, groundY + 3, 'long',  { t, run: false });
      drawChibiBack(pb, 176, groundY + 3, 'short', { t, run: false });
    } else {
      drawChibiChar(pb, 146, groundY + 3, 'long',  { facing: 1,  pose: 'peace', expr: 'laugh', t });
      drawChibiChar(pb, 174, groundY + 3, 'short', { facing: -1, pose: 'peace', expr: 'laugh', t });
      drawPixelHeart(pb, 160, groundY - 32 - Math.sin(t * 6) * 2, '#ff7aa8');
    }
  } else {
    const pt = lt - flashT;
    const ejectP = smoothstep((pt - 0.35) / 2.8);
    const devP = smoothstep((pt - 1.4) / 2.4);
    const camY = 48, slotY = camY + 38;
    if (ejectP > 0.01) {
      const savedTop = pb.buf32.slice(0, slotY * W);
      const pw = 74, ph = 78, px = 160 - pw / 2;
      const py = Math.round(lerp(slotY - ph + 4, slotY + 2, ejectP));
      outlinedBox(pb, px, py, pw, ph, '#fff9f0', '#cfc2b0');
      const ix = px + 5, iy = py + 5, iw = pw - 10, ih = 52;
      pb.ditherRect(ix, iy, iw, 36, '#6e4578', '#ffc78c', 5);
      pb.circle(ix + 32, iy + 28, 10, '#fff7d4');
      pb.rect(ix, iy + 36, iw, 10, '#593769');
      pb.rect(ix, iy + 46, iw, 6, '#dead8c');
      drawChibiChar(pb, ix + 21, iy + 50, 'long',  { facing: 1,  pose: 'peace', expr: 'laugh', t: 0 });
      drawChibiChar(pb, ix + 43, iy + 50, 'short', { facing: -1, pose: 'peace', expr: 'laugh', t: 0 });
      if (devP < 0.99) pb.blendRect(ix, iy, iw, ih, '#1e2538', (1 - devP) * 0.85);
      drawPixelHeart(pb, px + pw / 2, py + ph - 10, '#ff7aa8');
      pb.buf32.set(savedTop, 0);
    }
    drawPolaroidCamera(pb, 160, camY, Math.max(0, 1 - pt / 0.85));
    if (pt < 0.4) pb.applyDissolveMask(1 - smoothstep(pt / 0.4), '#fffdf5');
  }
  if (t > 28.0) pb.applyDissolveMask(smoothstep((t - 28.0) / 1.9), '#090b17');
}

export function renderFrame(pb, t) {
  if (t < 10.0) renderCosmicIntro(pb, t);
  else if (t < 20.0) renderTwilightDance(pb, t);
  else renderSunsetPolaroidFinale(pb, t);

  pb.applyFilmVignette(0.18);

  const cuts = [10.0, 20.0];
  const halfDur = 0.16;
  for (const cut of cuts) {
    const d = Math.abs(t - cut);
    if (d < halfDur) pb.applyDissolveMask((1 - d / halfDur) * 0.85, '#0b0e1f');
  }
}
