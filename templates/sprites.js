// Personal Story Pixel MV — 通用 Q 版像素人物与电影级道具库
// 支持 5 种发型（long / short / boy / ponytail / bun）、任意发色与穿搭配色、
// 正面多姿态、背影奔跑、电影致敬双人舞（如 La La Land）、雨伞、音符、复古拍立得相机！

import { hexToU32 } from './engine.js';
import { outlinedBox } from './scene_kit.js';

export const CHAR_OUT = '#241838';

export const DEFAULT_PRESETS = {
  long:     { hairStyle: 'long',     hairMain: '#251d29', hairHi: '#4a3a52', hairDark: '#16111a', topMain: '#fff6e8', topShade: '#e8dac3', botMain: '#364f82', legCol: '#364f82' },
  short:    { hairStyle: 'short',    hairMain: '#f7df94', hairHi: '#fff6d4', hairDark: '#d4b362', topMain: '#2d3448', topShade: '#1e2433', botMain: '#212533', legCol: '#f5f6fa' },
  boy:      { hairStyle: 'boy',      hairMain: '#242030', hairHi: '#484061', hairDark: '#15121f', topMain: '#dce8f7', topShade: '#b8cce6', botMain: '#2b334d', legCol: '#2b334d' },
  ponytail: { hairStyle: 'ponytail', hairMain: '#3b2522', hairHi: '#6b443e', hairDark: '#241513', topMain: '#ffe6eb', topShade: '#f0c5ce', botMain: '#3b4a78', legCol: '#ffe4d1' },
  bun:      { hairStyle: 'bun',      hairMain: '#2c2233', hairHi: '#524061', hairDark: '#1a1321', topMain: '#e8f5e9', topShade: '#c5e0c8', botMain: '#3c4d6b', legCol: '#f5f6fa' },
};

export function drawChibiHead(pb, x, headTop, presetKey = 'long', opts = {}) {
  const base = DEFAULT_PRESETS[presetKey] || DEFAULT_PRESETS.long;
  const pal = { ...base, ...(opts.palette || {}) };
  const { facing = 1, expr = 'normal', t = 0, sunglasses = false, glasses = false, sway = 0 } = opts;
  const style = pal.hairStyle || 'long';
  const skin = pal.skin || '#ffe4d1';
  const blush = '#ff9eb5';

  if (style === 'bun') {
    outlinedBox(pb, x - 3, headTop - 4, 6, 5, pal.hairMain, CHAR_OUT);
    pb.rect(x - 1, headTop - 3, 2, 1, pal.hairHi);
  } else if (style === 'ponytail') {
    const px = facing > 0 ? x - 10 : x + 5;
    outlinedBox(pb, px + sway, headTop + 1, 5, 10, pal.hairMain, CHAR_OUT);
    pb.rect(px + 1 + sway, headTop + 3, 2, 5, pal.hairDark);
  }

  outlinedBox(pb, x - 6, headTop + 2, 12, 11, skin, CHAR_OUT);
  if (style === 'long') {
    outlinedBox(pb, x - 7, headTop, 14, 6, pal.hairMain, CHAR_OUT);
    pb.rect(x - 4, headTop + 1, 3, 1, pal.hairHi);
    pb.rect(x + 1, headTop + 1, 3, 1, pal.hairHi);
    pb.rect(x - 5, headTop + 5, 3, 2, pal.hairMain);
    pb.rect(x + 3, headTop + 5, 3, 2, pal.hairMain);
    pb.rect(x - 6, headTop + 5, 2, 7, pal.hairMain);
    pb.rect(x + 5, headTop + 5, 2, 7, pal.hairMain);
  } else if (style === 'short') {
    outlinedBox(pb, x - 8, headTop, 16, 10, pal.hairMain, CHAR_OUT);
    pb.rect(x - 4, headTop + 5, 9, 7, skin);
    pb.rect(x - 5, headTop + 1, 4, 2, pal.hairHi);
    pb.rect(x + 2, headTop + 1, 3, 2, pal.hairHi);
    pb.rect(x - 7 + sway, headTop + 8, 3, 2, pal.hairDark);
    pb.rect(x + 5 + sway, headTop + 8, 3, 2, pal.hairDark);
    pb.rect(x - 4, headTop + 4, 2, 2, pal.hairMain);
    pb.rect(x + 2, headTop + 4, 2, 2, pal.hairMain);
  } else if (style === 'boy') {
    outlinedBox(pb, x - 7, headTop, 14, 6, pal.hairMain, CHAR_OUT);
    pb.rect(x - 4, headTop + 1, 4, 1, pal.hairHi);
    pb.rect(x - 6, headTop + 5, 2, 3, pal.hairMain);
    pb.rect(x + 4, headTop + 5, 2, 3, pal.hairMain);
    pb.rect(x - 3, headTop + 4, 2, 2, pal.hairMain);
    pb.rect(x + 1, headTop + 4, 2, 2, pal.hairMain);
  } else {
    outlinedBox(pb, x - 7, headTop, 14, 6, pal.hairMain, CHAR_OUT);
    pb.rect(x - 4, headTop + 1, 3, 1, pal.hairHi);
    pb.rect(x + 1, headTop + 1, 3, 1, pal.hairHi);
    pb.rect(x - 6, headTop + 5, 2, 5, pal.hairMain);
    pb.rect(x + 4, headTop + 5, 2, 5, pal.hairMain);
  }

  const fx = x + (facing > 0 ? 1 : -1);
  const eyeY = headTop + 7;
  pb.rect(fx - 4, eyeY + 2, 2, 1, blush);
  pb.rect(fx + 2, eyeY + 2, 2, 1, blush);

  if (sunglasses) {
    pb.rect(fx - 4, eyeY, 3, 2, '#1a1826');
    pb.rect(fx + 1, eyeY, 3, 2, '#1a1826');
    pb.rect(fx - 1, eyeY, 2, 1, '#1a1826');
    pb.setPx(fx - 3, eyeY, hexToU32('#94e3ff'));
    pb.setPx(fx + 2, eyeY, hexToU32('#94e3ff'));
    pb.rect(fx - 1, eyeY + 3, 2, 1, '#e66c88');
    return;
  }

  if (expr === 'happy' || expr === 'laugh') {
    pb.setPx(fx - 3, eyeY + 1, hexToU32(CHAR_OUT)); pb.setPx(fx - 2, eyeY, hexToU32(CHAR_OUT)); pb.setPx(fx - 1, eyeY + 1, hexToU32(CHAR_OUT));
    pb.setPx(fx + 1, eyeY + 1, hexToU32(CHAR_OUT)); pb.setPx(fx + 2, eyeY, hexToU32(CHAR_OUT)); pb.setPx(fx + 3, eyeY + 1, hexToU32(CHAR_OUT));
    pb.rect(fx - 1, eyeY + 3, 2, expr === 'laugh' ? 2 : 1, expr === 'laugh' ? '#f06c86' : '#d96c82');
  } else if (expr === 'cry' || expr === 'sad') {
    pb.rect(fx - 3, eyeY + 1, 2, 1, CHAR_OUT);
    pb.rect(fx + 1, eyeY + 1, 2, 1, CHAR_OUT);
    if (expr === 'cry') {
      const tearDrop = Math.floor(t * 7) % 4;
      pb.rect(fx - 3, eyeY + 2, 1, 2, '#7ad7ff');
      pb.rect(fx + 2, eyeY + 2, 1, 2, '#7ad7ff');
      pb.setPx(fx - 3, eyeY + 3 + tearDrop, hexToU32('#c7f3ff'));
      pb.setPx(fx + 2, eyeY + 2 + ((tearDrop + 2) % 4), hexToU32('#c7f3ff'));
    }
    pb.setPx(fx, eyeY + 3, hexToU32('#a86c7a'));
  } else if (expr === 'sing') {
    pb.rect(fx - 3, eyeY, 2, 2, CHAR_OUT); pb.setPx(fx - 3, eyeY, hexToU32('#ffffff'));
    pb.rect(fx + 1, eyeY, 2, 2, CHAR_OUT); pb.setPx(fx + 1, eyeY, hexToU32('#ffffff'));
    pb.rect(fx - 1, eyeY + 3, 2, 2, '#ff6b8b');
  } else {
    const blink = (t * 0.7 + (style === 'long' ? 0 : 1.9)) % 3.8 > 3.65;
    if (blink) {
      pb.rect(fx - 3, eyeY + 1, 2, 1, CHAR_OUT);
      pb.rect(fx + 1, eyeY + 1, 2, 1, CHAR_OUT);
    } else {
      pb.rect(fx - 3, eyeY, 2, 2, CHAR_OUT); pb.setPx(fx - 3, eyeY, hexToU32('#ffffff'));
      pb.rect(fx + 1, eyeY, 2, 2, CHAR_OUT); pb.setPx(fx + 1, eyeY, hexToU32('#ffffff'));
    }
  }
  if (glasses) {
    pb.rect(fx - 4, eyeY - 1, 4, 1, '#5c4b42'); pb.rect(fx + 1, eyeY - 1, 4, 1, '#5c4b42');
    pb.setPx(fx, eyeY, hexToU32('#5c4b42'));
  }
}

export function drawChibiChar(pb, cx, footY, presetKey = 'long', opts = {}) {
  const base = DEFAULT_PRESETS[presetKey] || DEFAULT_PRESETS.long;
  const pal = { ...base, ...(opts.palette || {}) };
  const {
    facing = 1, pose = 'idle', expr = 'normal', t = 0, prop = null,
    sunglasses = false, glasses = false, apron = false, headphones = false,
    sport = false, backpack = false, pull = 0,
  } = opts;

  const x = Math.round(cx), fy = Math.round(footY);
  const isLong = pal.hairStyle === 'long';
  let bob = 0, legPhase = 0;
  if (pose === 'walk') { legPhase = Math.sin(t * 9); bob = -Math.round(Math.abs(legPhase) * 1.5); }
  else if (pose === 'run') { legPhase = Math.sin(t * 14); bob = -Math.round(Math.abs(legPhase) * 2.2); }
  else if (pose === 'cheer') { bob = -Math.round(Math.abs(Math.sin(t * 9)) * 2.5); }
  else if (pose === 'bike') { bob = Math.sin(t * 12) > 0 ? -1 : 0; }
  else if (pose === 'peace') { bob = -Math.round(Math.abs(Math.sin(t * 8)) * 2); }
  else if (pose === 'cook' || pose === 'flex') { bob = Math.sin(t * 10) > 0.35 ? -1 : 0; }
  else if (pose === 'idle') { bob = Math.sin(t * 2.6) > 0.5 ? -1 : 0; }

  const sitOffset = (pose === 'sit' || pose === 'cry' || pose === 'eat' || pose === 'pulldown') ? 4 : 0;
  const bodyTop = fy - 12 + bob + sitOffset;
  const headTop = bodyTop - 13;
  const topMain = sport ? '#ff7597' : pal.topMain;
  const botMain = sport ? '#222638' : pal.botMain;
  const skin = pal.skin || '#ffe4d1';

  if (backpack) {
    const bpX = facing > 0 ? x - 12 : x + 5;
    outlinedBox(pb, bpX, bodyTop - 2, 8, 10, isLong ? '#4cd495' : '#ff993b', CHAR_OUT);
    pb.rect(bpX + 1, bodyTop - 1, 6, 3, isLong ? '#88f0be' : '#ffd06b');
  }
  if (isLong) {
    const sway = (pose === 'run' || pose === 'bike') ? -facing * 2 : Math.round(Math.sin(t * 3) * 0.8);
    outlinedBox(pb, x - 9 + sway, headTop + 4, 18, 17, pal.hairMain, CHAR_OUT);
    pb.rect(x - 7 + sway, headTop + 12, 2, 5, pal.hairDark);
    pb.rect(x + 5 + sway, headTop + 12, 2, 5, pal.hairDark);
  }

  if (pose === 'sit' || pose === 'cry' || pose === 'pulldown') {
    outlinedBox(pb, x + facing * 2 - 3, fy - 4, 7, 4, pal.legCol, CHAR_OUT);
    pb.rect(x + facing * 4, fy - 3, 3, 3, '#261e29');
  } else if (pose === 'bike') {
    const ped = Math.round(Math.sin(t * 10) * 2);
    pb.rect(x - 2, fy - 5 + ped, 3, 4, pal.legCol);
    pb.rect(x + 1, fy - 5 - ped, 3, 4, pal.legCol);
  } else {
    const sw = Math.round(legPhase * 3);
    for (const lx of [x - 3 + sw, x + 1 - sw]) {
      pb.rect(lx - 1, fy - 6, 4, 6, CHAR_OUT);
      pb.rect(lx, fy - 5, 2, 3, pal.legCol);
      pb.rect(lx, fy - 2, 2, 2, '#28202a');
    }
  }

  outlinedBox(pb, x - 5, bodyTop, 10, 8, topMain, CHAR_OUT);
  pb.rect(x - 4, bodyTop + 6, 8, 2, botMain);
  if (apron) {
    pb.rect(x - 3, bodyTop + 2, 6, 6, '#ff9eb5');
    pb.rect(x - 2, bodyTop + 4, 4, 2, '#ffd6e2');
  }

  const armY = bodyTop + 2;
  if (pose === 'cheer') {
    pb.rect(x - 8, armY - 3, 4, 3, CHAR_OUT); pb.rect(x - 8, armY - 3, 2, 2, skin);
    pb.rect(x + 4, armY - 3, 4, 3, CHAR_OUT); pb.rect(x + 6, armY - 3, 2, 2, skin);
  } else if (pose === 'peace') {
    pb.rect(x - 7, armY - 4, 3, 5, CHAR_OUT); pb.rect(x - 6, armY - 3, 1, 3, skin);
    pb.setPx(x - 7, armY - 5, hexToU32(skin)); pb.setPx(x - 5, armY - 5, hexToU32(skin));
    pb.rect(x + 4, armY - 4, 3, 5, CHAR_OUT); pb.rect(x + 5, armY - 3, 1, 3, skin);
    pb.setPx(x + 4, armY - 5, hexToU32(skin)); pb.setPx(x + 6, armY - 5, hexToU32(skin));
  } else if (pose === 'eat') {
    const ch = Math.sin(t * 5) > 0.2 ? -1 : 0;
    pb.rect(x + facing * 3, armY + ch, 4, 3, CHAR_OUT);
    pb.rect(x + facing * 4, armY + 1 + ch, 2, 1, skin);
    pb.line(x + facing * 6, armY + 1 + ch, x + facing * 10, armY + 3 + ch, '#d9a46c');
  } else if (pose === 'cook') {
    const toss = Math.round(Math.sin(t * 10) * 2);
    pb.rect(x + facing * 3, armY - 1 + toss, 5, 3, CHAR_OUT);
    pb.rect(x + facing * 4, armY + toss, 3, 1, skin);
  } else if (pose === 'pulldown') {
    const handY = Math.round(headTop - 7 + pull * 13);
    const eX = Math.round(7 + pull * 3), eY = Math.round(armY - 4 + pull * 5);
    pb.line(x - 4, armY, x - eX, eY, skin); pb.line(x - eX, eY, x - 9, handY, skin);
    pb.line(x + 4, armY, x + eX, eY, skin); pb.line(x + eX, eY, x + 9, handY, skin);
  } else if (pose === 'flex') {
    pb.rect(x - 11, armY - 1, 7, 4, CHAR_OUT); pb.rect(x - 10, armY, 5, 2, skin); pb.rect(x - 12, armY - 5, 4, 6, CHAR_OUT); pb.rect(x - 11, armY - 4, 2, 4, skin);
    pb.rect(x + 4, armY - 1, 7, 4, CHAR_OUT); pb.rect(x + 5, armY, 5, 2, skin); pb.rect(x + 8, armY - 5, 4, 6, CHAR_OUT); pb.rect(x + 9, armY - 4, 2, 4, skin);
  } else if (prop === 'reachLeft') {
    pb.rect(x - 10, armY - 1, 6, 3, CHAR_OUT); pb.rect(x - 9, armY, 4, 1, topMain); pb.rect(x - 11, armY, 2, 2, skin);
  } else if (prop === 'reachRight') {
    pb.rect(x + 4, armY - 1, 6, 3, CHAR_OUT); pb.rect(x + 5, armY, 4, 1, topMain); pb.rect(x + 9, armY, 2, 2, skin);
  } else {
    pb.rect(x - 6, armY, 2, 4, CHAR_OUT); pb.rect(x - 5, armY + 1, 1, 2, topMain);
    pb.rect(x + 4, armY, 2, 4, CHAR_OUT); pb.rect(x + 4, armY + 1, 1, 2, topMain);
  }

  drawChibiHead(pb, x, headTop, presetKey, { facing, expr, t, sunglasses, glasses, palette: pal });
  if (headphones) {
    pb.rect(x - 6, headTop - 1, 12, 2, '#d8e3f5');
    pb.rect(x - 8, headTop + 4, 3, 5, '#3b4a73'); pb.rect(x + 5, headTop + 4, 3, 5, '#3b4a73');
  }

  const hx = x + facing * 6, hy = bodyTop + 3;
  if (prop === 'bag') { outlinedBox(pb, hx - 2, hy + 1, 5, 6, '#d99b66', CHAR_OUT); }
  else if (prop === 'coffee') { outlinedBox(pb, hx - 2, hy - 1, 5, 6, '#fff8eb', CHAR_OUT); pb.rect(hx - 1, hy + 1, 3, 2, '#c78a52'); }
  else if (prop === 'mic') { pb.line(hx, hy + 2, hx + facing * 2, hy - 2, '#2d3242'); pb.circle(hx + facing * 2, hy - 3, 2, '#dce8ff'); }
  else if (prop === 'shopping') {
    outlinedBox(pb, x - 11, hy, 5, 6, '#ff85b3', CHAR_OUT);
    outlinedBox(pb, x + 6, hy - 1, 5, 6, '#ffd24c', CHAR_OUT);
  } else if (prop === 'pole') {
    const sw = Math.round(Math.sin(t * 9) * 2.5);
    pb.line(hx, hy - 2, hx + facing * 3 + sw, fy, '#cfa06e');
  }
}

export const drawChibiGirl = drawChibiChar;

export function drawChibiBack(pb, cx, footY, presetKey = 'long', opts = {}) {
  const base = DEFAULT_PRESETS[presetKey] || DEFAULT_PRESETS.long;
  const pal = { ...base, ...(opts.palette || {}) };
  const { t = 0, run = true, holdSide = 0, armRaise = 0 } = opts;
  const x = Math.round(cx), fy = Math.round(footY);
  const phase = run ? Math.sin(t * 11) : 0;
  const bob = run ? -Math.round(Math.abs(phase) * 2.2) : 0;
  const bodyTop = fy - 12 + bob;
  const headTop = bodyTop - 12;
  const style = pal.hairStyle || 'long';
  const skin = pal.skin || '#ffe4d1';

  const lOff = run && phase > 0 ? -2 : 0;
  const rOff = run && phase <= 0 ? -2 : 0;
  pb.rect(x - 4, fy - 6 + lOff, 4, 6, CHAR_OUT); pb.rect(x - 3, fy - 5 + lOff, 2, 3, pal.legCol); pb.rect(x - 3, fy - 2 + lOff, 2, 2, '#2a1f29');
  pb.rect(x + 1, fy - 6 + rOff, 4, 6, CHAR_OUT); pb.rect(x + 2, fy - 5 + rOff, 2, 3, pal.legCol); pb.rect(x + 2, fy - 2 + rOff, 2, 2, '#2a1f29');

  outlinedBox(pb, x - 5, bodyTop, 10, 8, pal.topMain, CHAR_OUT);
  pb.rect(x - 4, bodyTop + 6, 8, 2, pal.botMain);

  const armY = bodyTop + 2;
  const ly = (holdSide !== -1 && armRaise > 0.3) ? armY - 4 : armY;
  const ry = (holdSide !== 1 && armRaise > 0.3) ? armY - 4 : armY;
  pb.rect(x - 8, ly, 4, 3, CHAR_OUT); pb.rect(x - 7, ly + 1, 2, 1, skin);
  pb.rect(x + 4, ry, 4, 3, CHAR_OUT); pb.rect(x + 5, ry + 1, 2, 1, skin);

  const sway = Math.round(Math.sin(t * 9) * (run ? 1.4 : 0.4));
  if (style === 'long') {
    outlinedBox(pb, x - 7, headTop, 14, 12, pal.hairMain, CHAR_OUT);
    outlinedBox(pb, x - 6 + sway, headTop + 8, 12, 9, pal.hairMain, CHAR_OUT);
    pb.rect(x - 4 + sway, headTop + 16, 8, 3, pal.hairMain);
  } else if (style === 'short') {
    outlinedBox(pb, x - 8, headTop, 16, 11, pal.hairMain, CHAR_OUT);
    pb.rect(x - 8 + sway, headTop + 8, 3, 3, pal.hairDark);
    pb.rect(x + 5 + sway, headTop + 8, 3, 3, pal.hairDark);
  } else {
    outlinedBox(pb, x - 7, headTop, 14, 10, pal.hairMain, CHAR_OUT);
    if (style === 'bun') outlinedBox(pb, x - 3, headTop - 4, 6, 5, pal.hairMain, CHAR_OUT);
    if (style === 'ponytail') outlinedBox(pb, x - 2 + sway, headTop + 4, 5, 11, pal.hairDark, CHAR_OUT);
  }
  pb.rect(x - 4, headTop + 1, 8, 1, pal.hairHi);
}

export function drawDancePartner(pb, cx, footY, presetKey = 'long', opts = {}) {
  const base = DEFAULT_PRESETS[presetKey] || DEFAULT_PRESETS.long;
  const pal = { ...base, ...(opts.palette || {}) };
  const { move = 'kick', side = -1, t = 0, facing = 1, outfit = 'dress', dressCol = '#ffe14d', tieCol = '#c9385a' } = opts;
  const x = Math.round(cx), fy = Math.round(footY);
  const skin = pal.skin || '#ffe4d1';
  const beat = Math.sin(t * 7.2);
  let bob = 0, skirtSway = 0, hairSway = 0;

  if (move === 'kick') { bob = -Math.round(Math.abs(beat) * 2.4); skirtSway = beat * 2.2; hairSway = -Math.round(beat * 2); }
  else if (move === 'twirl') { bob = -Math.round(Math.abs(Math.sin(t * 9.5)) * 2.6); skirtSway = Math.sin(t * 11) * 3.0; hairSway = Math.round(Math.cos(t * 9) * 2.5); }
  else { bob = -Math.round(Math.abs(Math.sin(t * 4.2)) * 1.2); skirtSway = side * 1.4; hairSway = side; }

  const bodyTop = fy - 12 + bob;
  const headTop = bodyTop - 13;

  if (pal.hairStyle === 'long') {
    outlinedBox(pb, x - 9 + hairSway, headTop + 4, 18, 17, pal.hairMain, CHAR_OUT);
    pb.rect(x - 7 + hairSway, headTop + 12, 2, 5, pal.hairDark);
    pb.rect(x + 5 + hairSway, headTop + 12, 2, 5, pal.hairDark);
  }

  const legCol = outfit === 'dress' ? skin : '#252c4a';
  const shoeMain = '#1d182b', shoeCap = '#fffaf0';
  if (move === 'kick') {
    const kickDir = beat >= 0 ? 1 : -1;
    const kickMag = Math.abs(beat);
    const pX = x - kickDir * 2;
    pb.rect(pX - 1, fy - 6, 4, 6, CHAR_OUT); pb.rect(pX, fy - 5, 2, 3, legCol); pb.rect(pX, fy - 2, 2, 2, shoeMain);
    const kX = Math.round(x + kickDir * (2 + kickMag * 5.5));
    const kY = Math.round(fy - 2 - kickMag * 3.5);
    pb.line(x + kickDir, fy - 5, kX, kY, CHAR_OUT); pb.line(x + kickDir, fy - 4, kX, kY + 1, legCol);
    pb.rect(kX - 1, kY - 1, 3, 3, shoeMain); pb.setPx(kX + kickDir, kY, hexToU32(shoeCap));
  } else if (move === 'twirl') {
    const sw = Math.round(Math.sin(t * 10) * 3);
    pb.rect(x - 3 + sw, fy - 6, 3, 6, CHAR_OUT); pb.rect(x - 2 + sw, fy - 5, 1, 3, legCol); pb.rect(x - 2 + sw, fy - 2, 2, 2, shoeMain);
    pb.rect(x + 1 - sw, fy - 6, 3, 6, CHAR_OUT); pb.rect(x + 2 - sw, fy - 5, 1, 3, legCol); pb.rect(x + 1 - sw, fy - 2, 2, 2, shoeMain);
  } else {
    const inX = x - side * 2, outX = x + side * 7;
    pb.rect(inX - 1, fy - 6, 4, 6, CHAR_OUT); pb.rect(inX, fy - 5, 2, 3, legCol); pb.rect(inX, fy - 2, 2, 2, shoeMain);
    pb.line(x + side, fy - 5, outX, fy - 2, CHAR_OUT); pb.line(x + side, fy - 4, outX, fy - 1, legCol);
    pb.rect(outX - 1, fy - 3, 3, 3, shoeMain); pb.setPx(outX + side, fy - 2, hexToU32(shoeCap));
  }

  if (outfit === 'dress') {
    outlinedBox(pb, x - 4, bodyTop, 8, 5, dressCol, CHAR_OUT);
    pb.rect(x - 2, bodyTop + 1, 4, 1, '#fff8c4');
    const fl = Math.round(skirtSway);
    outlinedBox(pb, x - 6 + fl, bodyTop + 5, 12, 4, dressCol, CHAR_OUT);
    outlinedBox(pb, x - 7 + fl, bodyTop + 7, 14, 3, '#f0b824', CHAR_OUT);
    pb.rect(x - 4 + fl, bodyTop + 6, 3, 2, '#fff5a3');
  } else {
    outlinedBox(pb, x - 5, bodyTop, 10, 7, '#fffaf0', CHAR_OUT);
    pb.rect(x, bodyTop + 1, 1, 5, tieCol);
    pb.rect(x - 4, bodyTop + 6, 8, 2, '#252c4a');
    pb.setPx(x, bodyTop + 6, hexToU32('#f0c869'));
  }

  const sleeveCol = outfit === 'dress' ? dressCol : '#fffaf0';
  if (move === 'kick') {
    const lY = bodyTop + 1 - Math.round(Math.max(0, -beat) * 4);
    const rY = bodyTop + 1 - Math.round(Math.max(0, beat) * 4);
    pb.line(x - 4, bodyTop + 2, x - 9, lY - 1, CHAR_OUT); pb.line(x - 4, bodyTop + 3, x - 9, lY, sleeveCol); pb.rect(x - 10, lY - 1, 2, 2, skin);
    pb.line(x + 4, bodyTop + 2, x + 9, rY - 1, CHAR_OUT); pb.line(x + 4, bodyTop + 3, x + 9, rY, sleeveCol); pb.rect(x + 9, rY - 1, 2, 2, skin);
  } else if (move === 'twirl') {
    const inDir = -side;
    pb.line(x + inDir * 4, bodyTop + 1, x + inDir * 8, bodyTop - 6, CHAR_OUT); pb.line(x + inDir * 4, bodyTop + 2, x + inDir * 8, bodyTop - 5, skin);
    pb.line(x + side * 4, bodyTop + 2, x + side * 10, bodyTop - 1, CHAR_OUT); pb.line(x + side * 4, bodyTop + 3, x + side * 10, bodyTop, skin);
  } else {
    const inDir = -side;
    pb.line(x + inDir * 4, bodyTop + 1, x + inDir * 10, bodyTop - 7, CHAR_OUT); pb.line(x + inDir * 4, bodyTop + 2, x + inDir * 10, bodyTop - 6, skin);
    pb.rect(x + inDir * 10 - 1, bodyTop - 8, 3, 2, skin);
    pb.line(x + side * 4, bodyTop + 1, x + side * 11, bodyTop - 4, CHAR_OUT); pb.line(x + side * 4, bodyTop + 2, x + side * 11, bodyTop - 3, skin);
    pb.rect(x + side * 11 - 1, bodyTop - 5, 2, 2, skin);
  }

  drawChibiHead(pb, x, headTop, presetKey, { facing, expr: 'laugh', t, sway: hairSway, palette: pal });
}

export function drawPixelHeart(pb, cx, cy, col = '#ff7aa8') {
  const rows = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
  pb.drawSprite(rows, cx - 3, cy - 3, { X: col });
}

export function drawMusicNote(pb, x, y, col = '#ffe86b') {
  const rows = ['..XXXX', '..X..X', '..X..X', 'XXX.XX', 'XXX.XX'];
  pb.drawSprite(rows, x, y, { X: col });
}

export function drawPottedPlant(pb, cx, baseY) {
  const x = Math.round(cx), y = Math.round(baseY);
  outlinedBox(pb, x - 5, y - 9, 10, 9, '#c96f4a', '#4a281d');
  pb.rect(x - 6, y - 11, 12, 3, '#e0825a');
  pb.circle(x - 4, y - 16, 4, '#3a8c57');
  pb.circle(x + 4, y - 16, 4, '#4aa368');
  pb.circle(x, y - 20, 5, '#58b876');
}

export function drawBigUmbrella(pb, cx, topY, mainHex = '#ffd24c', shadeHex = '#e09a24') {
  const x = Math.round(cx), y = Math.round(topY), r = 21;
  pb.rect(x, y + 6, 2, 28, '#4a3228');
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
  const w = 92, h = 44;
  const x = Math.round(cx - w / 2), y = Math.round(topY);
  pb.blendRect(x + 3, y + 3, w, h, '#1d1026', 0.36);
  outlinedBox(pb, x, y, w, 30, '#fff7eb', '#2a1e2e');
  outlinedBox(pb, x + 2, y + 26, w - 4, 18, '#302f42', '#191826');
  pb.rect(x + 2, y + 2, w - 4, 3, '#ffffff');
  const stripes = ['#ff5978', '#ff993b', '#ffe04d', '#58d47a', '#52b8ff'];
  for (let i = 0; i < stripes.length; i++) pb.rect(x + 12 + i * 2, y + 2, 2, 26, stripes[i]);
  outlinedBox(pb, x + w - 26, y + 5, 19, 10, flashGlow > 0.1 ? '#fffbe0' : '#dce6f2', '#2a1e2e');
  if (flashGlow > 0.05) pb.softGlow(x + w - 16, y + 10, 26 * flashGlow, '#fff5b8', 0.65 * flashGlow);
  outlinedBox(pb, x + 28, y + 6, 9, 8, '#1a1e30', '#484c66');
  outlinedBox(pb, x + 5, y + 16, 6, 6, '#ff4d6d', '#591625');
  const lx = Math.round(cx), ly = y + 19;
  pb.circle(lx, ly, 12, '#1b1a29'); pb.circle(lx, ly, 10, '#3e425c');
  pb.circle(lx, ly, 8, '#14192b'); pb.circle(lx, ly, 5, '#253559');
  pb.circle(lx - 2, ly - 2, 2, '#9ce0ff');
  pb.rect(x + 10, y + 36, w - 20, 4, '#10101a');
  pb.rect(x + 11, y + 35, w - 22, 1, '#4c4b66');
}
