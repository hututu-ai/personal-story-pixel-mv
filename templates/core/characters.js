// ============================================================================
// Personal Story Pixel MV Studio v4.0 — Generic Character, Ensemble & Props Kit
// Zero hardcoded client characters! Fully palette-driven with:
//   - Back-hair-first layering (never covers necklaces/sweaters)
//   - 1px hollow glasses (never dark eye blocks)
//   - pose: 'none' (clean arm hiding for external hand-holding chains)
//   - Zero mechanical idle bouncing (grounded subtle breathing & micro-acting)
//   - drawCharacterZoom() integer-scale blit (100% consistent close-ups/mirrors!)
// ============================================================================

import { PixelBuffer, hexToU32 } from './engine.js';
import { outlinedBox } from './world.js';

export const CHAR_OUT = '#23192e';

export const SKIN_TONES = {
  light:  { main: '#ffe2cf', shade: '#e8bba2' },
  warm:   { main: '#f2c29b', shade: '#d49a72' },
  olive:  { main: '#d9a477', shade: '#b57e55' },
  brown:  { main: '#9e6844', shade: '#784a2d' },
  deep:   { main: '#69422b', shade: '#4a2c1b' },
};

export const CHARACTER_PRESETS = {
  heroA: {
    hairStyle: 'bob', hairMain: '#382722', hairHi: '#61453c', hairDark: '#1c1314',
    skin: 'light', glasses: 'square', glassesCol: '#2c2538',
    topMain: '#2f8a74', topLit: '#46ab90', topShade: '#1d5e52', collar: '#fff5e6',
    botMain: '#38588c', botShade: '#263d66', shoe: '#f5f2eb',
  },
  heroB: {
    hairStyle: 'long', hairMain: '#26202e', hairHi: '#4a4159', hairDark: '#16121d',
    skin: 'light', glasses: 'round', glassesCol: '#d4ae6a', hairclip: '#ffd966',
    topMain: '#a6adb8', topLit: '#bec5d1', topShade: '#818996', necklace: '#f2d06b', bag: '#993440',
    botMain: '#3d6399', botShade: '#2a4570', shoe: '#f5f2eb',
  },
  shortHair: {
    hairStyle: 'short', hairMain: '#2b2433', hairHi: '#4f435e', hairDark: '#17131c',
    skin: 'warm', glasses: false,
    topMain: '#d95b5b', topLit: '#ed7b7b', topShade: '#a63c3c',
    botMain: '#2d3752', botShade: '#1d2438', shoe: '#f0ece4',
  },
  ponytail: {
    hairStyle: 'ponytail', hairMain: '#472c26', hairHi: '#754b42', hairDark: '#291814',
    skin: 'light', glasses: false,
    topMain: '#f2b8c6', topLit: '#ffd4df', topShade: '#cc8f9e',
    botMain: '#3d4f7d', botShade: '#283659', shoe: '#fffaf0',
  },
  bun: {
    hairStyle: 'bun', hairMain: '#2a2230', hairHi: '#4c4057', hairDark: '#17121c',
    skin: 'olive', glasses: false,
    topMain: '#e6b85c', topLit: '#f5d07a', topShade: '#ba8d3c',
    botMain: '#364459', botShade: '#242e3d', shoe: '#f5f2eb',
  },
  curly: {
    hairStyle: 'curly', hairMain: '#1f1821', hairHi: '#3d3142', hairDark: '#120d14',
    skin: 'deep', glasses: false,
    topMain: '#49997b', topLit: '#65b898', topShade: '#316e57',
    botMain: '#2e3a59', botShade: '#1d263d', shoe: '#f5f2eb',
  },
  elder: {
    hairStyle: 'short', hairMain: '#d6dce6', hairHi: '#ffffff', hairDark: '#9ca5b5',
    skin: 'warm', glasses: 'round', glassesCol: '#70687d',
    topMain: '#6e5c82', topLit: '#8c78a3', topShade: '#4f4061',
    botMain: '#343b4d', botShade: '#222736', shoe: '#4a3a35',
  },
};

function resolveSpec(roleOrSpec) {
  if (typeof roleOrSpec === 'string') return { ...(CHARACTER_PRESETS[roleOrSpec] || CHARACTER_PRESETS.heroA) };
  const base = CHARACTER_PRESETS[roleOrSpec?.base || 'heroA'] || CHARACTER_PRESETS.heroA;
  return { ...base, ...roleOrSpec };
}

// Unified 26px expressive pixel character (grounded, non-bouncing, back-hair-first)
export function drawCharacter(pb, cx, footY, roleOrSpec = 'heroA', opts = {}) {
  const spec = resolveSpec(roleOrSpec);
  const {
    t = 0, facing = 1, pose = 'idle', expr = 'smile', back = false,
    scarf = null, hat = null, barefoot = false, sitOffset = 0,
    sunSide = -1, shadow = true, tintShadow = '#2b4454', phase = 0,
  } = opts;

  const ix = Math.round(cx);
  const iy = Math.round(footY + sitOffset);
  // Natural grounded motion ONLY: subtle step lift during walk; zero mechanical bounce during idle!
  const stepLift = pose === 'walk' ? Math.round(Math.abs(Math.sin(t * 6.5 + phase)) * -1.2) : 0;
  const breath = pose === 'idle' ? (Math.sin(t * 2.2 + phase) > 0.72 ? -1 : 0) : 0;
  const by = iy + stepLift;
  const hy = by - 26 + breath;

  if (shadow && sitOffset === 0) {
    pb.castEllipseShadow(ix + (-sunSide) * 4, iy + 1, 8, 2.8, tintShadow, 0.44);
  }

  const sk = typeof spec.skin === 'string' ? (SKIN_TONES[spec.skin] || SKIN_TONES.light) : spec.skin;
  const skin = sk.main, skinSh = sk.shade;
  const blush = '#f598a4';
  const windHair = Math.round(Math.sin(t * 3.4 + phase) * 1.1);
  const style = spec.hairStyle || 'short';

  // 1) Back hair layer FIRST (for long hair in front view, so it never covers sweater/necklace!)
  if (style === 'long' && !back) {
    pb.rect(ix - 8, hy + 2, 16, 17, CHAR_OUT);
    pb.rect(ix - 7, hy + 3, 14, 15, spec.hairMain);
    pb.rect(ix - 8 + windHair, hy + 14, 3, 5, spec.hairMain);
    pb.rect(ix + 5 + windHair, hy + 14, 3, 5, spec.hairDark);
  } else if (style === 'ponytail' && !back) {
    const px = facing > 0 ? ix - 10 : ix + 6;
    outlinedBox(pb, px + windHair, hy + 2, 5, 11, spec.hairMain, CHAR_OUT);
    pb.rect(px + 1 + windHair, hy + 4, 2, 6, spec.hairDark);
  }

  // 2) Legs & shoes (shortened if sitting)
  const step = pose === 'walk' ? Math.round(Math.sin(t * 6.5 + phase) * 2) : 0;
  if (pose === 'sit') {
    pb.rect(ix - 5, by - 5, 4, 4, spec.botMain);
    pb.rect(ix + 1, by - 5, 4, 4, spec.botShade);
    pb.rect(ix - 5, by - 1, 4, 2, spec.shoe);
    pb.rect(ix + 1, by - 1, 4, 2, spec.shoe);
  } else if (barefoot) {
    pb.rect(ix - 4, by - 7, 3, 4, spec.botMain); pb.rect(ix + 1, by - 7, 3, 4, spec.botShade);
    pb.rect(ix - 4, by - 3 + step, 3, 3, skin);  pb.rect(ix + 1, by - 3 - step, 3, 3, skinSh);
  } else {
    pb.rect(ix - 4, by - 7, 3, 5, spec.botMain); pb.rect(ix + 1, by - 7, 3, 5, spec.botShade);
    pb.rect(ix - 5, by - 2 + step, 4, 2, spec.shoe); pb.rect(ix + 1, by - 2 - step, 4, 2, spec.shoe);
    pb.rect(ix - 5, by + step, 4, 1, CHAR_OUT);      pb.rect(ix + 1, by - step, 4, 1, CHAR_OUT);
  }

  // 3) Torso & accessories
  const torsoY = by - 16 + breath;
  pb.rect(ix - 6, torsoY, 12, 10, CHAR_OUT);
  pb.rect(ix - 5, torsoY + 1, 10, 8, spec.topMain);
  pb.rect(ix - 5, torsoY + 1, 4, 8, spec.topLit || spec.topMain);
  pb.rect(ix + 2, torsoY + 1, 3, 8, spec.topShade || spec.topMain);
  if (!back && spec.collar) pb.rect(ix - 2, torsoY + 1, 4, 2, spec.collar);
  if (!back && spec.necklace) {
    pb.rect(ix - 2, torsoY + 2, 4, 1, spec.necklace);
    pb.setPx(ix, torsoY + 3, '#fff0ad');
  }
  if (spec.bag) {
    pb.line(ix - 4, torsoY + 1, ix + 4, torsoY + 8, spec.bag);
    pb.rect(ix + 2, torsoY + 6, 5, 5, CHAR_OUT);
    pb.rect(ix + 3, torsoY + 7, 3, 3, spec.bag);
    pb.setPx(ix + 4, torsoY + 8, '#f0c454');
  }
  if (scarf) {
    pb.rect(ix - 5, torsoY, 10, 2, scarf);
    const wave = Math.round(Math.sin(t * 4.5 + phase) * 1.4);
    pb.line(ix - facing * 5, torsoY + 1, ix - facing * 10, torsoY + 2 + wave, scarf);
    pb.line(ix - facing * 5, torsoY + 2, ix - facing * 9, torsoY + 3 + wave, scarf);
  }

  // 4) Arms (pose === 'none' suppresses arms cleanly for hand-holding chains!)
  if (pose !== 'none') {
    const slL = spec.topLit || spec.topMain;
    const slR = spec.topShade || spec.topMain;
    if (pose === 'wave') {
      pb.rect(ix - 7, torsoY + 2, 2, 5, slL); pb.setPx(ix - 7, torsoY + 7, skin);
      const wv = Math.round(Math.sin(t * 8 + phase) * 1.5);
      pb.line(ix + 5, torsoY + 2, ix + 8 + wv, torsoY - 3, slR);
      pb.rect(ix + 7 + wv, torsoY - 4, 2, 2, skin);
    } else if (pose === 'cheer' || pose === 'peace') {
      pb.line(ix - 5, torsoY + 2, ix - 8, torsoY - 3, slL); pb.rect(ix - 9, torsoY - 4, 2, 2, skin);
      pb.line(ix + 5, torsoY + 2, ix + 8, torsoY - 3, slR); pb.rect(ix + 7, torsoY - 4, 2, 2, skin);
    } else if (pose === 'holdRight') {
      pb.rect(ix - 7, torsoY + 2, 2, 5, slL); pb.setPx(ix - 7, torsoY + 7, skin);
      pb.rect(ix + 5, torsoY + 3, 4, 2, skin);
    } else if (pose === 'holdLeft') {
      pb.rect(ix + 5, torsoY + 2, 2, 5, slR); pb.setPx(ix + 6, torsoY + 7, skin);
      pb.rect(ix - 9, torsoY + 3, 4, 2, skin);
    } else {
      pb.rect(ix - 7, torsoY + 2, 2, 5, slL); pb.setPx(ix - 7, torsoY + 7, skin);
      pb.rect(ix + 5, torsoY + 2, 2, 5, slR); pb.setPx(ix + 6, torsoY + 7, skin);
    }
  }

  // 5) Head, Hair & Expression
  if (style === 'bun') {
    outlinedBox(pb, ix - 3, hy - 4, 6, 5, spec.hairMain, CHAR_OUT);
    pb.rect(ix - 1, hy - 3, 2, 1, spec.hairHi);
  }
  if (style === 'curly') {
    pb.circle(ix - 6, hy + 2, 4, CHAR_OUT); pb.circle(ix + 6, hy + 2, 4, CHAR_OUT);
    pb.circle(ix - 6, hy + 2, 3, spec.hairMain); pb.circle(ix + 6, hy + 2, 3, spec.hairMain);
  }

  if (back) {
    if (style === 'long') {
      pb.rect(ix - 8, hy + 2, 16, 17, CHAR_OUT);
      pb.rect(ix - 7, hy + 3, 14, 15, spec.hairMain);
      pb.rect(ix - 6, hy + 15, 12, 2, spec.hairDark);
    }
    pb.rect(ix - 7, hy, 14, 12, CHAR_OUT);
    pb.rect(ix - 6, hy + 1, 12, 10, spec.hairMain);
    pb.rect(ix - 5, hy + 1, 10, 1, spec.hairHi);
    if (style !== 'long') pb.rect(ix - 3, hy + 11, 6, 1, skinSh);
    if (spec.hairclip) pb.rect(ix + 2, hy + 4, 3, 1, spec.hairclip);
  } else {
    pb.rect(ix - 7, hy, 14, 12, CHAR_OUT);
    pb.rect(ix - 6, hy + 1, 12, 10, skin);
    pb.rect(ix + 3, hy + 4, 3, 7, skinSh);
    pb.rect(ix - 6, hy + 1, 12, 4, spec.hairMain);
    pb.rect(ix - 5, hy + 1, 9, 1, spec.hairHi);
    if (style === 'bob') {
      pb.rect(ix - 7, hy + 2, 2, 8, spec.hairMain);
      pb.rect(ix + 5, hy + 2, 2, 8, spec.hairDark);
      pb.rect(ix - 2, hy + 4, 3, 1, spec.hairMain);
    } else if (style === 'long') {
      pb.rect(ix - 7, hy + 2, 2, 12, spec.hairMain);
      pb.rect(ix + 5, hy + 2, 2, 12, spec.hairDark);
    } else if (style === 'hijab') {
      pb.rect(ix - 7, hy, 14, 13, spec.hairMain);
      pb.rect(ix - 5, hy + 3, 10, 8, skin);
    } else {
      pb.rect(ix - 7, hy + 2, 2, 5, spec.hairMain);
      pb.rect(ix + 5, hy + 2, 2, 5, spec.hairDark);
    }
    if (spec.hairclip) pb.rect(ix + 2, hy + 2, 3, 1, spec.hairclip);

    // Eyes & Mouth
    if (expr === 'laugh' || expr === 'happy') {
      pb.rect(ix - 4, hy + 6, 2, 1, CHAR_OUT); pb.rect(ix + 2, hy + 6, 2, 1, CHAR_OUT);
      pb.rect(ix - 1, hy + 9, 3, expr === 'laugh' ? 2 : 1, '#e35d76');
    } else if (expr === 'sad' || expr === 'cry') {
      pb.rect(ix - 4, hy + 7, 2, 1, CHAR_OUT); pb.rect(ix + 2, hy + 7, 2, 1, CHAR_OUT);
      if (expr === 'cry') { pb.setPx(ix - 3, hy + 8, '#7ad6ff'); pb.setPx(ix + 3, hy + 8, '#7ad6ff'); }
      pb.rect(ix - 1, hy + 9, 2, 1, '#b56e7e');
    } else {
      pb.rect(ix - 4, hy + 6, 2, 2, CHAR_OUT); pb.setPx(ix - 4, hy + 6, '#ffffff');
      pb.rect(ix + 2, hy + 6, 2, 2, CHAR_OUT); pb.setPx(ix + 2, hy + 6, '#ffffff');
      pb.rect(ix - 1, hy + 9, 2, 1, '#d96b7c');
    }
    pb.rect(ix - 5, hy + 8, 2, 1, blush);
    pb.rect(ix + 3, hy + 8, 2, 1, blush);

    // 1px Hollow Glasses (never opaque dark blocks over eyes!)
    if (spec.glasses) {
      const gc = spec.glassesCol || '#2c2538';
      pb.rect(ix - 5, hy + 5, 4, 1, gc); pb.rect(ix - 5, hy + 8, 4, 1, gc);
      pb.rect(ix - 5, hy + 5, 1, 4, gc); pb.rect(ix - 2, hy + 5, 1, 4, gc);
      pb.rect(ix + 1, hy + 5, 4, 1, gc); pb.rect(ix + 1, hy + 8, 4, 1, gc);
      pb.rect(ix + 1, hy + 5, 1, 4, gc); pb.rect(ix + 4, hy + 5, 1, 4, gc);
      pb.rect(ix - 1, hy + 6, 2, 1, gc);
    }
  }

  if (hat === 'grad') {
    pb.rect(ix - 8, hy - 2, 16, 2, '#1f2333');
    pb.rect(ix - 5, hy - 4, 10, 2, '#2a3045');
    pb.line(ix + 6, hy - 1, ix + 7, hy + 3, '#ffd24c');
  } else if (hat === 'beanie') {
    pb.rect(ix - 7, hy - 2, 14, 4, '#c94c4c');
    pb.rect(ix - 6, hy - 3, 12, 2, '#e36464');
  }
}

// 100% consistent integer-scale close-up (for mirror scenes, portraits, video calls!)
export function drawCharacterZoom(pb, cx, footY, roleOrSpec, opts = {}, zoomScale = 2) {
  const miniW = 36, miniH = 40;
  const mini = new PixelBuffer(miniW, miniH, true);
  drawCharacter(mini, 18, 36, roleOrSpec, { ...opts, shadow: false });
  pb.blitScaled(mini, Math.round(cx - 18 * zoomScale), Math.round(footY - 36 * zoomScale), zoomScale);
}

// ===== Reusable Props & Story Symbols =====

export function drawPixelHeart(pb, cx, cy, col = '#ff7aa8') {
  pb.drawSprite(['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'], cx - 3, cy - 3, { X: col });
}

export function drawMusicNote(pb, x, y, col = '#ffe86b') {
  pb.drawSprite(['..XXXX', '..X..X', '..X..X', 'XXX.XX', 'XXX.XX'], x, y, { X: col });
}

export function drawPeaceDove(pb, cx, cy, t = 0, dir = 1, scale = 1) {
  const flap = Math.sin(t * 9 + cx * 0.1) > 0;
  const rows = flap
    ? ['..XX.....', '.XXXX....', '..XXXXXX.', '....XXXXO', '....XX...']
    : ['.........', '...XXXX..', '..XXXXXX.', '.XXXXXXXO', '...XX....'];
  pb.drawSprite(rows, cx - 4 * scale, cy - 2 * scale, { X: '#fffdf7', O: '#f5b841' }, { flipX: dir < 0, scale });
}

export function drawBigUmbrella(pb, cx, topY, mainHex = '#ffd24c', shadeHex = '#e09a24') {
  const x = Math.round(cx), y = Math.round(topY), r = 22;
  pb.rect(x, y + 6, 2, 30, '#4a3228');
  for (let dy = -12; dy <= 0; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      const d = Math.hypot(dx, dy * 1.8);
      if (d <= r) {
        const col = (d > r - 1.5 || dy === 0) ? CHAR_OUT : (dx > 6 ? shadeHex : mainHex);
        pb.setPx(x + dx, y + 12 + dy, hexToU32(col));
      }
    }
  }
}

export function drawPolaroidCamera(pb, cx, topY, flashGlow = 0) {
  const w = 104, h = 50;
  const x = Math.round(cx - w / 2), y = Math.round(topY);
  pb.blendRect(x + 4, y + 4, w, h, '#1d1026', 0.36);
  outlinedBox(pb, x, y, w, 34, '#fff7eb', '#2a1e2e');
  outlinedBox(pb, x + 2, y + 30, w - 4, 20, '#302f42', '#191826');
  pb.rect(x + 2, y + 2, w - 4, 3, '#ffffff');
  const stripes = ['#ff5978', '#ff993b', '#ffe04d', '#58d47a', '#52b8ff'];
  for (let i = 0; i < stripes.length; i++) pb.rect(x + 14 + i * 2, y + 2, 2, 30, stripes[i]);
  outlinedBox(pb, x + w - 28, y + 6, 20, 11, flashGlow > 0.1 ? '#fffbe0' : '#dce6f2', '#2a1e2e');
  if (flashGlow > 0.05) pb.softGlow(x + w - 18, y + 11, 30 * flashGlow, '#fff5b8', 0.65 * flashGlow);
  outlinedBox(pb, x + 32, y + 7, 10, 9, '#1a1e30', '#484c66');
  outlinedBox(pb, x + 6, y + 18, 7, 7, '#ff4d6d', '#591625');
  const lx = Math.round(cx), ly = y + 22;
  pb.circle(lx, ly, 13, '#1b1a29'); pb.circle(lx, ly, 11, '#3e425c');
  pb.circle(lx, ly, 9, '#14192b');  pb.circle(lx, ly, 5.5, '#253559');
  pb.circle(lx - 2, ly - 2, 2.2, '#9ce0ff');
  pb.rect(x + 12, y + 41, w - 24, 4, '#10101a');
  pb.rect(x + 13, y + 40, w - 26, 1, '#4c4b66');
}
