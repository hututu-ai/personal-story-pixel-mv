// Personal Story Pixel MV — 单句一行歌词时间轴 & 统一文字叠加层（index.html 与 render_mv.py 共享单一真相源！）
// 铁律：
// 1. 每条 text 仅放一个短句，严禁把两句并列成「xxx，xxxx」或「xxx xxxx」；
// 2. 所有 start / end 必须通过实听原声切片校准到 0.1s；
// 3. 只需要在这里修改片名、场景彩蛋文字和结尾寄语，预览器与 1080p 渲染器会自动 100% 同步！

import { smoothstep } from './engine.js';

export const MV_DURATION = 30.0; // TODO: 替换为实际音频截取总时长（推荐 90–115s）

export const TITLE_CARD = {
  start: 1.4,
  end: 6.6,
  title: '歌  曲  名',
  subtitle: '歌手名 · 专属像素叙事 MV',
};

export const CLOSING_CARD = {
  start: 24.5,
  end: 29.2,
  title: '歌  曲  名',
  dedication: '谢谢你让生活变得有滋有味',
};

export const LYRICS = [
  { start: 10.2, end: 13.8, text: '第一句单行歌词' },
  { start: 14.0, end: 17.5, text: '第二句单行歌词' },
  { start: 17.8, end: 21.5, text: '第三句单行歌词' },
];

export function getActiveLyric(t) {
  for (let i = 0; i < LYRICS.length; i++) {
    const line = LYRICS[i];
    if (line.text && t >= line.start && t < line.end) {
      const fadeIn = Math.min(1, (t - line.start) / 0.22);
      const fadeOut = Math.min(1, (line.end - t) / 0.22);
      return { text: line.text, alpha: Math.min(fadeIn, fadeOut) };
    }
  }
  return null;
}

export function drawOutlinedText(ctx, text, x, y, font, fill, stroke, lineWidth, alpha = 1) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = lineWidth;
  ctx.strokeStyle = stroke;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function drawOverlay(dctx, t) {
  dctx.save();
  dctx.scale(2, 2);
  const cw = 960, ch = 540;

  if (t >= TITLE_CARD.start && t <= TITLE_CARD.end) {
    const alpha = Math.min(
      smoothstep((t - TITLE_CARD.start) / 1.0),
      smoothstep((TITLE_CARD.end - t) / 1.0)
    );
    drawOutlinedText(dctx, TITLE_CARD.title, cw / 2, ch * 0.36,
      '700 46px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif', '#fffaf0', '#0c0f24', 7, alpha);
    drawOutlinedText(dctx, TITLE_CARD.subtitle, cw / 2, ch * 0.47,
      '500 18px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif', '#dbe3fa', '#0c0f24', 4, alpha * 0.9);
  }

  if (t >= CLOSING_CARD.start && t <= CLOSING_CARD.end) {
    const alpha = Math.min(
      smoothstep((t - CLOSING_CARD.start) / 0.8),
      smoothstep((CLOSING_CARD.end - t) / 1.0)
    );
    drawOutlinedText(dctx, CLOSING_CARD.title, cw / 2, ch * 0.105,
      '700 38px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif', '#fff9eb', '#2b1633', 6, alpha);
    drawOutlinedText(dctx, CLOSING_CARD.dedication, cw / 2, ch * 0.195,
      '600 17px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif', '#ffe9d1', '#2b1633', 4, alpha * 0.95);
  }

  const lyric = getActiveLyric(t);
  if (lyric) {
    drawOutlinedText(dctx, lyric.text, cw / 2, ch - 36,
      '600 24px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif', '#ffffff', '#090b1a', 6, lyric.alpha);
  }
  dctx.restore();
}
