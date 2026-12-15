// ============================================================================
// Personal Story Pixel MV Studio v4.0 — Lyrics Timeline & Overlay (Single Truth)
// Rules:
//   1. Strictly ONE short phrase per lyric line (never concatenate two lines).
//   2. Calibrate every start/end timestamp to 0.1s by listening to audio chunks.
//   3. Subtitles automatically clear cinema letterbox bars via barH!
// ============================================================================

import { drawSubtitleOverlay, drawDioramaPin } from './core/cinema.js';

export const MV_DURATION = 20.0; // Replace with actual song duration (typically 90-120s)

export const TITLE_CARD = {
  start: 0.6,
  end: 4.2,
  title: 'MEMORY  ISLAND',
  subtitle: 'Personal Story Pixel MV Studio · v4.0 Cinema Engine',
};

export const CLOSING_CARD = {
  start: 16.8,
  end: 19.6,
  title: 'MEMORY  ISLAND',
  dedication: 'Every ordinary moment becomes a film when remembered together',
};

export const LYRICS = [
  { start: 0.8,  end: 4.6,  text: '晨光穿过山谷唤醒溪水' },
  { start: 5.4,  end: 9.6,  text: '雨夜小巷亮着等你归来的灯' },
  { start: 10.4, end: 14.6, text: '把走过的院落收藏成云端浮岛' },
  { start: 15.2, end: 18.8, text: '快门定格此刻的金色落日' },
];

export function drawOverlay(dctx, t, barH = 0) {
  drawSubtitleOverlay(dctx, t, {
    titleCard: TITLE_CARD,
    closingCard: CLOSING_CARD,
    lyrics: LYRICS,
    barH,
    extraDraw: (ctx, ct) => {
      // Minimal Niwa-style map pins on Scene 3 (Isometric Floating Memory Island)
      if (ct >= 10.5 && ct <= 14.7) {
        const a = Math.min(1, (ct - 10.5) / 0.4, (14.7 - ct) / 0.4);
        drawDioramaPin(ctx, 515, 118, 'Old Courtyard', '#ffd470', a);
        drawDioramaPin(ctx, 298, 286, 'Garden Beds', '#8ed468', a);
        drawDioramaPin(ctx, 534, 378, 'Campfire', '#ff8c42', a);
      }
    },
  });
}
