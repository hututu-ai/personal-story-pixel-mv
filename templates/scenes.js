// ============================================================================
// Personal Story Pixel MV Studio v4.0 — 4-Scene Flagship Starter Showcase
// Demonstrates all 4 v4.0 visual pillars in 20 seconds (480x270 -> 1080p):
//   00-05s · Scene 1: PixelCore 6-Plane Alpine Valley + Stepped God-Rays
//   05-10s · Scene 2: Rainy Indigo Alley + Additive Bloom + True Puddle Mirror
//   10-15s · Scene 3: Niwa 2.5D Isometric Floating Island + Stippled Mist & Fire
//   15-20s · Scene 4: IMAX Climax Reveal + Sunset Silhouettes -> Polaroid Finale
// ============================================================================

import { W, H, hash2d, lerp, smoothstep, fbm1d, valueNoise2d } from './core/engine.js';
import {
  applyAdditiveBloom, applyPuddleReflection, drawCinematicRain,
  drawPixelGodRays, drawStippledMistField, drawPixelFireAndSmoke, drawFloatingLantern,
} from './core/atmosphere.js';
import {
  PALETTES, outlinedBox, drawBrickWall, drawStarfield, drawCraterMoon,
  drawPainterlyCloud, drawFacetedMountainRange, drawWindingStream,
  drawCoastalPine, drawSculptedRock, drawGrassTuft, drawWildflower,
  drawForegroundGrass, drawOverhangingTreeFrame,
  isoProject, drawIsoDioramaIsland, drawIsoTiledHouse, drawIsoSakuraTree,
  drawIsoGardenPlot, drawIsoPond, drawIsoGate,
} from './core/world.js';
import {
  drawCharacter, drawPixelHeart, drawPeaceDove, drawBigUmbrella, drawPolaroidCamera,
} from './core/characters.js';
import { composeCameraFX } from './core/cinema.js';

export const SCENE_SHOTS = [
  { start: 0.0,  end: 5.0,  label: '01_PixelCore_Valley', move: 'zoomIn',   amount: 0.055, barH: 40 },
  { start: 5.0,  end: 10.0, label: '02_Rainy_Alley',      move: 'panRight', amount: 0.045, barH: 40 },
  { start: 10.0, end: 15.0, label: '03_Niwa_Diorama',     move: 'zoomIn',   amount: 0.050, barH: 40 },
  { start: 15.0, end: 20.0, label: '04_IMAX_Polaroid',    move: 'zoomOut',  amount: 0.045, barH: [40, 0] },
];

export function getCameraFX(t) {
  return composeCameraFX(t, SCENE_SHOTS, { climaxTime: 15.0, climaxFlash: 0.65, climaxShake: 8 });
}

// ===== Scene 1 (0-5s): PixelCore 6-Plane Alpine Valley =====
function renderAlpineValley(pb, t) {
  // Plane 0: Velvet sky + flat-bottomed clouds
  pb.ditherSky(0, 148, PALETTES.meadowDaylight.sky, 14);
  drawPainterlyCloud(pb, 118 + t * 2.2, 46, 52, 16, { rim: '#fffef5', lit: '#f5f2eb', shade: '#b8cbe0' }, 11);
  drawPainterlyCloud(pb, 342 + t * 1.6, 58, 62, 18, { rim: '#fffef5', lit: '#f0edf0', shade: '#b2c4db' }, 23);

  // Plane 1: Faceted directional-normal snow peaks + valley mist ribbon
  drawFacetedMountainRange(pb, 144, [
    [95, 56, 95, 110],
    [235, 38, 120, 130],
    [395, 54, 110, 105],
  ], { mistY: 122, mistH: 5 });

  // Plane 2: Distant atmospheric pine ridge & still mountain lake (extends below meadow horizon!)
  for (let px = 0; px < W; px++) {
    const treeTop = Math.round(138 - fbm1d(px * 0.055, 7, 3) * 14);
    pb.rect(px, treeTop, 1, 146 - treeTop, '#4e7573');
  }
  pb.ditherRect(0, 144, W, 30, '#84c2d9', '#5a99b8', 6);
  for (let y = 146; y < 159; y += 3) {
    const wx = 180 + Math.round(Math.sin(t * 2.2 + y) * 6);
    pb.blendRect(wx, y, 42 - (y - 146) * 2, 1, '#f0fbff', 0.45);
  }

  // Plane 4: Sunlit warm / shaded cool organic rolling meadow + perspective S-curve stream
  for (let px = 0; px < W; px++) {
    const horizon = Math.round(156 + Math.sin(px * 0.015) * 6 + fbm1d(px * 0.025, 19, 2) * 8);
    for (let py = horizon; py < H; py++) {
      const f = (py - horizon) / Math.max(1, H - horizon);
      const sunPatch = Math.sin(px * 0.018 - py * 0.024) + (valueNoise2d(px * 0.05, py * 0.05, 5) - 0.5) * 0.65;
      let col = sunPatch > 0.25 ? '#9ac45a' : sunPatch > -0.25 ? '#6ba34e' : '#3d704a';
      if (f > 0.72) col = sunPatch > 0.2 ? '#7ab04c' : '#325e43';
      pb.setPx(px, py, col);
    }
  }
  drawWindingStream(pb, [
    [258, 158], [238, 174], [268, 194], [230, 218], [192, 246], [166, 270],
  ], 6, 46, t);

  // Plane 3 & 5: Sculpted coastal pines, moss rocks, wildflowers & grounded characters
  drawCoastalPine(pb, 94, 192, 0.92, 17, 1);
  drawCoastalPine(pb, 404, 196, 1.0, 33, -1);
  drawSculptedRock(pb, 142, 214, 16, 9, 9, true);
  drawSculptedRock(pb, 344, 218, 18, 10, 14, true);

  const wind = Math.sin(t * 2.6) * 1.2;
  for (let i = 0; i < 36; i++) {
    const fx = 36 + Math.floor(hash2d(i, 51) * (W - 72));
    const fy = 172 + Math.floor(hash2d(i, 52) * 70);
    if (Math.abs(fx - 235) < 34) continue;
    if (i % 2 === 0) drawGrassTuft(pb, fx, fy, '#2f5e3e', '#86bf56', i, wind);
    else drawWildflower(pb, fx, fy, i % 4 === 0 ? '#fff9e8' : '#ffd97d', '#e88b3a', '#437542', wind);
  }

  // Grounded duo sitting/watching by the stream (natural poses, zero bouncing!)
  drawCharacter(pb, 304, 214, 'heroA', { t, facing: -1, pose: 'idle', expr: 'smile', phase: 0 });
  drawCharacter(pb, 326, 215, 'heroB', { t, facing: -1, pose: 'wave', expr: 'laugh', phase: 1.2 });

  // Stepped PixelCore diagonal god-rays + drifting pollen motes
  drawPixelGodRays(pb, 60, 0, 220, 240, 28, 84, '#fff4cc', 0.18, 3);
  drawPixelGodRays(pb, 165, 0, 345, 250, 24, 72, '#fff4cc', 0.14, 3);
  drawPeaceDove(pb, 150 + t * 14, 86 + Math.sin(t * 2) * 4, t, 1, 1);

  // Plane 6: Extreme foreground framing tree & swaying dark grass
  drawOverhangingTreeFrame(pb, 'left', t, { vines: true, fairyLights: true });
  drawForegroundGrass(pb, t, 248, 28);
}

// ===== Scene 2 (5-10s): Rainy Indigo Alley & True Puddle Mirror Reflection =====
function renderRainyAlley(pb, t) {
  const lt = t - 5.0;
  // 80% Cool Indigo Night Base (overlaps ground horizon cleanly, zero 1px seam!)
  pb.ditherSky(0, 188, PALETTES.rainyIndigo.sky, 12);
  drawStarfield(pb, t, 0, 0, W, 80, 35, 0.08, 303);

  // Narrowing depth side-alley on the right (breaks flat-wall monotony!)
  pb.fillPoly([[318, 48], [480, 30], [480, 186], [318, 186]], '#161c36');
  pb.fillPoly([[354, 76], [428, 70], [428, 186], [354, 186]], '#10152b');
  // Alley power pole & drooping cables
  pb.rect(344, 38, 4, 148, '#0c1021');
  pb.line(302, 56, 344, 62, '#1f2847');
  pb.line(348, 62, 478, 52, '#1f2847');
  // Distant glowing alley lantern receding into depth
  pb.rect(388, 118, 6, 9, '#ff944d');
  applyAdditiveBloom(pb, 391, 122, 18, '#ff8533', 0.38);

  // Left-center warm timber cafe / izakaya facade (Dry Base with woodgrain & tiles)
  const bx = 34, by = 52, bw = 282, bh = 134;
  drawBrickWall(pb, bx, by + 26, bw, bh - 26, '#2a263b', '#191626', '#3a3452', 6, 14);
  // Dark tiled eaves roof + 1px cool wet specular rim highlight
  pb.fillPoly([[bx - 10, by + 28], [bx + 8, by], [bx + bw - 4, by], [bx + bw + 8, by + 28]], '#1e253b');
  for (let tx = bx; tx < bx + bw; tx += 12) {
    pb.line(tx, by + 2, tx - 4, by + 27, '#131829');
    pb.setPx(tx, by + 2, '#6d8cb8'); // wet skylight rim
  }
  pb.rect(bx - 10, by + 27, bw + 18, 2, '#6280ad');

  // 20% Warm Hero Light Sources: large cafe window + doorway + hanging red/gold lanterns
  outlinedBox(pb, bx + 22, by + 48, 92, 54, '#ffda85', '#1d1424');
  pb.ditherRect(bx + 24, by + 50, 88, 50, '#ffeaa8', '#f0a651', 5);
  pb.rect(bx + 66, by + 50, 3, 50, '#362426');
  pb.rect(bx + 24, by + 74, 88, 3, '#362426');
  // Warm cafe door
  outlinedBox(pb, bx + 148, by + 52, 44, 80, '#4a2f28', '#1a1118');
  pb.ditherRect(bx + 154, by + 58, 32, 34, '#ffe599', '#e89643', 4);
  // Noren curtain + warm glowing lanterns
  for (let i = 0; i < 3; i++) {
    outlinedBox(pb, bx + 206 + i * 22, by + 44, 20, 22, '#2d4b73', '#162338');
  }
  const lanterns = [
    { x: bx + 132, y: by + 44, col: '#ff6b4a' },
    { x: bx + 200, y: by + 44, col: '#ff8547' },
    { x: bx + 272, y: by + 44, col: '#ff6b4a' },
  ];
  for (const L of lanterns) {
    pb.ellipse(L.x, L.y, 5, 7, L.col);
    pb.ellipse(L.x, L.y, 3, 5, '#ffe599');
  }

  // Wet dark stone street floor
  pb.ditherRect(0, 186, W, H - 186, '#1c243b', '#101526', 6);
  pb.rect(0, 186, W, 2, '#5c7aa6'); // wet curb highlight
  for (let py = 194; py < H; py += 12) pb.blendRect(0, py, W, 1, '#0c1020', 0.45);

  // Additive warm light bleed BEFORE reflection so puddle mirrors the glowing facade!
  applyAdditiveBloom(pb, bx + 68, by + 76, 66, '#ffb85c', 0.42);
  applyAdditiveBloom(pb, bx + 170, by + 84, 52, '#ffa84d', 0.36);
  for (const L of lanterns) applyAdditiveBloom(pb, L.x, L.y, 30, L.col, 0.48);

  // Grounded duo sharing a big yellow umbrella walking calmly past the warm window
  const walkX = 218 + lt * 5;
  drawCharacter(pb, walkX - 9, 198, 'heroA', { t, facing: 1, pose: 'walk', expr: 'smile', shadow: false });
  drawCharacter(pb, walkX + 9, 198, 'heroB', { t, facing: 1, pose: 'walk', expr: 'happy', shadow: false, phase: 0.9 });
  drawBigUmbrella(pb, walkX, 152, '#ffd24c', '#d98f1e');

  // Atmospheric Post-Pass: True pixel-buffer planar mirror puddles + cinematic rain!
  applyPuddleReflection(pb, 138, 226, 98, 28, 186, t, { ripples: 6, seed: 19 });
  applyPuddleReflection(pb, 344, 224, 72, 24, 186, t, { ripples: 4, seed: 43 });
  drawCinematicRain(pb, t, {
    count: 96, slant: -0.22, groundY: 192, roofY: by + 27,
    warmZones: [
      { x: bx + 68, y: by + 76, r: 62 },
      { x: bx + 170, y: by + 84, r: 48 },
      { x: 391, y: 122, r: 22 },
    ],
  });
}

// ===== Scene 3 (10-15s): Niwa 2.5D Rich Floating Archipelago & Courtyard Diorama =====
function renderNiwaDiorama(pb, t) {
  // 1) Rich multi-layered golden-cerulean sky + distant atmospheric mountain sea of clouds (ZERO empty blue void!)
  pb.ditherSky(0, H, ['#4a78b5', '#76a6d6', '#b8d4e8', '#e6e4de', '#f7dfcb'], 14);
  // Distant misty mountain range peeking above the cloud sea across the horizon
  drawFacetedMountainRange(pb, 178, [
    [52, 92, 84, 90],
    [164, 108, 72, 82],
    [326, 98, 86, 95],
    [438, 84, 82, 88],
  ], { litHex: '#dce6f2', midHex: '#b2c7de', shadowHex: '#8ca8c7', deepHex: '#7391b5', mistY: 146, mistH: 8 });

  // Distant floating satellite islets left & right (creates a living sky archipelago!)
  drawIsoDioramaIsland(pb, 54, 114, 3, 3, 22, 11, { cliffH: 24, seed: 71, drawPath: false, waterfall: true, t });
  drawIsoSakuraTree(pb, 50, 124, 0.55, 73, { deep: '#1e423b', shadow: '#2d6149', mid: '#4b8f54', light: '#7ec25f', rim: '#b4de76' });
  drawIsoDioramaIsland(pb, 428, 108, 3, 3, 22, 11, { cliffH: 22, seed: 83, drawPath: false });
  drawIsoSakuraTree(pb, 430, 118, 0.58, 89);

  // Lush billowing multi-layer sea of clouds filling the lower horizon & drifting slowly
  const cloudPalWarm = { rim: '#fff9ed', lit: '#f5ece6', shade: '#bdcce0' };
  drawPainterlyCloud(pb, 88 + Math.sin(t * 0.35) * 4, 52, 54, 15, cloudPalWarm, 31);
  drawPainterlyCloud(pb, 396 - Math.sin(t * 0.3) * 4, 48, 58, 16, cloudPalWarm, 47);
  drawPainterlyCloud(pb, 46 + Math.sin(t * 0.25) * 5, 198, 78, 26, cloudPalWarm, 53);
  drawPainterlyCloud(pb, 172 - Math.sin(t * 0.2) * 4, 214, 86, 28, cloudPalWarm, 61);
  drawPainterlyCloud(pb, 330 + Math.sin(t * 0.22) * 5, 212, 88, 28, cloudPalWarm, 67);
  drawPainterlyCloud(pb, 446 - Math.sin(t * 0.28) * 4, 196, 76, 26, cloudPalWarm, 73);
  drawPeaceDove(pb, 112 + (t - 10) * 14, 72 + Math.sin(t * 2.5) * 3, t, 1, 1);
  drawPeaceDove(pb, 368 - (t - 10) * 11, 66 + Math.cos(t * 2.2) * 3, t + 0.4, -1, 1);

  // 2) Hero-scale lush courtyard island (~76% frame width) with organic cliff & cascading waterfall!
  const ox = 240, oy = 62, tw = 36, th = 18;
  drawIsoDioramaIsland(pb, ox, oy, 10, 10, tw, th, { cliffH: 48, seed: 29, drawPath: true, waterfall: true, t });

  // 3) Dense Niwa-grade village landmarks & landscape features (zero barren patches!)
  // Back-left: Giant hero ancient sakura tree + companion lush oak casting deep shadow pool
  const [stx, sty] = isoProject(2.1, 4.2, 0, ox, oy, tw, th);
  const [otx, oty] = isoProject(0.9, 6.2, 0, ox, oy, tw, th);
  drawIsoSakuraTree(pb, stx, sty, 1.48, 11);
  drawIsoSakuraTree(pb, otx, oty, 0.92, 19, { deep: '#173832', shadow: '#265941', mid: '#458a4b', light: '#7dc257', rim: '#b8e06c' });

  // Mid-left: Plowed vegetable garden beds with tidy rows of green crops
  const [gx, gy] = isoProject(2.8, 7.2, 0, ox, oy, tw, th);
  drawIsoGardenPlot(pb, gx, gy, 54, 28);

  // Back-center & back-right: Multi-building courtyard cluster (kura storehouse + cozy cottage + courtyard archway gate)
  const [h1x, h1y] = isoProject(3.4, 2.0, 0, ox, oy, tw, th);
  const [h2x, h2y] = isoProject(6.2, 2.6, 0, ox, oy, tw, th);
  const [gateX, gateY] = isoProject(6.8, 5.2, 0, ox, oy, tw, th);
  drawIsoTiledHouse(pb, h1x, h1y, 50, 30, 24);
  drawIsoTiledHouse(pb, h2x, h2y, 40, 24, 18, { wallLit: '#e8dcc8', wallShade: '#bdb09c', roofMid: '#3a4254' });
  drawIsoGate(pb, gateX, gateY, 1.05);

  // Right-front: Turquoise mirror pond + companion blossom sapling + warm dancing campfire
  const [px, py] = isoProject(4.2, 8.6, 0, ox, oy, tw, th);
  drawIsoPond(pb, px, py, 26, 13, t);
  const [t3x, t3y] = isoProject(8.2, 4.4, 0, ox, oy, tw, th);
  drawIsoSakuraTree(pb, t3x, t3y, 0.88, 53);

  // Grounded protagonists strolling side-by-side along the central courtyard path
  const [c1x, c1y] = isoProject(4.2, 5.4, 0, ox, oy, tw, th);
  const [c2x, c2y] = isoProject(5.1, 5.7, 0, ox, oy, tw, th);
  drawCharacter(pb, c1x, c1y, 'heroA', { t, facing: 1, pose: 'holdRight', expr: 'smile' });
  drawCharacter(pb, c2x, c2y, 'heroB', { t, facing: -1, pose: 'holdLeft', expr: 'laugh', phase: 1.0 });

  // Warm campfire with 3-tone flames, sparks & Bayer stippled smoke
  const [fx, fy] = isoProject(6.8, 7.2, 0, ox, oy, tw, th);
  drawPixelFireAndSmoke(pb, fx, fy, 1.0, t, { smoke: true, wind: 4 });

  // 4) Drifting pink sakura petals + diagonal Niwa Bayer stippled sunbeam & valley mist!
  for (let i = 0; i < 24; i++) {
    const p = ((t * 0.25 + hash2d(i, 901)) % 1);
    const sx = Math.round(90 + hash2d(i, 902) * 300 + Math.sin(t * 2.2 + i) * 14 + p * 26);
    const sy = Math.round(74 + hash2d(i, 903) * 145 + p * 22);
    pb.setPx(sx, sy, i % 3 === 0 ? '#fff2f7' : '#f7bfd2');
  }
  drawStippledMistField(pb, 344, 118, 68, 44, '#fff8e3', 0.30, t); // sunlit Bayer pollen shimmer
  drawStippledMistField(pb, 146, 232, 118, 28, '#f2f7ff', 0.56, t);
  drawStippledMistField(pb, 336, 234, 118, 28, '#f2f7ff', 0.54, t + 1.4);
  drawStippledMistField(pb, 240, 250, 152, 24, '#ffffff', 0.50, t + 2.8);
}

// ===== Scene 4 (15-20s): IMAX Climax Reveal & Polaroid Lossless Eject Finale =====
function renderPolaroidFinale(pb, t) {
  const lt = t - 15.0;
  const flashT = 1.8;
  pb.ditherSky(0, H, PALETTES.goldenClimax.sky, 14);
  drawStarfield(pb, t, 0, 0, W, 92, 65, 0.16, 404);
  drawCraterMoon(pb, 412, 42, 13, 0.22);

  if (lt < flashT) {
    const p = smoothstep(lt / flashT);
    const sunY = Math.round(lerp(136, 124, p));
    const sunR = Math.round(lerp(24, 34, p));
    applyAdditiveBloom(pb, 240, sunY, sunR * 3.2, '#ffd485', 0.52);
    pb.ditherCircle(240, sunY, sunR, '#fff9de', '#ffd28a', 4);
    pb.ditherSky(156, 206, ['#b36578', '#6b3e6e', '#382552'], 10);
    // Strict horizontal ocean shimmer (never diagonal stripes!)
    for (let y = 160; y < 204; y += 3) {
      const rw = Math.max(8, Math.round(48 - (y - 160) * 0.6));
      const shift = Math.round(Math.sin(t * 3.4 + y * 0.7) * 3);
      pb.rect(240 - rw + shift, y, rw * 2, 1, '#ffe9b8');
    }
    pb.ditherRect(0, 206, W, H - 206, '#e0ac89', '#a67258', 5);

    const turn = lt > 0.85;
    drawCharacter(pb, 224, 214, 'heroA', { t, facing: 1, back: !turn, pose: turn ? 'peace' : 'holdRight', expr: 'laugh' });
    drawCharacter(pb, 256, 214, 'heroB', { t, facing: -1, back: !turn, pose: turn ? 'peace' : 'holdLeft', expr: 'laugh', phase: 0.7 });
    if (turn) drawPixelHeart(pb, 240, 174 - Math.sin(t * 6) * 2, '#ff7aa8');
    drawPeaceDove(pb, 118 + lt * 26, 94 - lt * 6, t, 1, 1);
    drawPeaceDove(pb, 362 - lt * 24, 88 - lt * 5, t + 0.5, -1, 1);
    drawFloatingLantern(pb, 94, 128 - lt * 12, 1.0, t);
    drawFloatingLantern(pb, 386, 134 - lt * 10, 0.9, t + 1.1);
  } else {
    const pt = lt - flashT;
    const ejectP = smoothstep((pt - 0.1) / 1.1);
    const devP = smoothstep((pt - 0.45) / 0.85);
    const camY = 66, slotY = camY + 42;
    drawFloatingLantern(pb, 88, 146 - pt * 14, 1.1, t);
    drawFloatingLantern(pb, 392, 152 - pt * 12, 1.0, t + 1.3);
    if (ejectP > 0.01) {
      // Lossless top-half snapshot prevents sky banding while Polaroid slides out!
      const savedTop = pb.buf32.slice(0, slotY * W);
      const pw = 96, ph = 102, px = Math.round(W / 2 - pw / 2);
      const py = Math.round(lerp(slotY - ph + 6, slotY + 4, ejectP));
      outlinedBox(pb, px, py, pw, ph, '#fff9f0', '#cfc2b0');
      const ix = px + 6, iy = py + 6, iw = pw - 12, ih = 70;
      pb.ditherRect(ix, iy, iw, 46, '#6e4578', '#ffc78c', 5);
      pb.circle(ix + iw / 2, iy + 36, 12, '#fff7d4');
      pb.rect(ix, iy + 46, iw, 14, '#593769');
      pb.rect(ix, iy + 60, iw, 10, '#dead8c');
      drawCharacter(pb, ix + 30, iy + 66, 'heroA', { t: 0, facing: 1, pose: 'peace', expr: 'laugh', shadow: false });
      drawCharacter(pb, ix + 54, iy + 66, 'heroB', { t: 0, facing: -1, pose: 'peace', expr: 'laugh', shadow: false });
      if (devP < 0.99) pb.blendRect(ix, iy, iw, ih, '#1e2538', (1 - devP) * 0.85);
      drawPixelHeart(pb, px + pw / 2, py + ph - 12, '#ff7aa8');
      pb.buf32.set(savedTop, 0);
    }
    drawPolaroidCamera(pb, W / 2, camY, Math.max(0, 1 - pt / 0.7));
    if (pt < 0.35) pb.applyDissolveMask(1 - smoothstep(pt / 0.35), '#fffdf5');
  }
  if (t > 18.8) pb.applyDissolveMask(smoothstep((t - 18.8) / 1.1), '#090b17');
}

export function renderFrame(pb, t) {
  pb.clear('#080b18');
  if (t < 5.0) renderAlpineValley(pb, t);
  else if (t < 10.0) renderRainyAlley(pb, t);
  else if (t < 15.0) renderNiwaDiorama(pb, t);
  else renderPolaroidFinale(pb, t);

  pb.applyFilmVignette(0.16);

  // Subtle dissolve transitions between acts (except hard IMAX climax beat at 15.0s!)
  for (const cut of [5.0, 10.0]) {
    const d = Math.abs(t - cut);
    if (d < 0.14) pb.applyDissolveMask((1 - d / 0.14) * 0.82, '#0b0e1f');
  }
}
