// ============================================================================
// Personal Story Pixel MV Studio v4.1 — Lyrics Timeline & Overlay (Single Truth)
// Rules:
//   1. Strictly ONE short phrase per lyric line (never concatenate two sentences).
//   2. Calibrate every start/end timestamp to 0.1s by listening to audio chunks.
//   3. Subtitles automatically clear cinema letterbox bars via barH.
// ============================================================================

import { drawSubtitleOverlay, drawDioramaPin } from './core/cinema.js';

export const MV_DURATION = 20.0; // Replace with your song duration (typically 80-120s)

export const TITLE_CARD = {
  start: 0.6,
  end: 4.2,
  title: 'MEMORY  ISLAND',
  subtitle: '100% Code-Driven 1080p Pixel Cinema · v4.1',
};

export const CLOSING_CARD = {
  start: 16.5,
  end: 19.6,
  title: 'MEMORY  ISLAND',
  dedication: 'Every ordinary moment becomes a film when remembered together',
};

export const LYRICS = [
  { start: 0.8,  end: 4.6,  text: 'Morning light wakes the valley stream' },
  { start: 5.4,  end: 9.6,  text: 'A warm lamp waits down the rainy alley' },
  { start: 10.4, end: 14.6, text: 'Every shared courtyard floats above the clouds' },
  { start: 15.2, end: 18.8, text: 'Lanterns rise as the coastal train glides by' },
];

export function drawOverlay(dctx, t, barH = 0) {
  drawSubtitleOverlay(dctx, t, {
    titleCard: TITLE_CARD,
    closingCard: CLOSING_CARD,
    lyrics: LYRICS,
    barH,
    extraDraw: (ctx, ct) => {
      // Minimal Niwa-style map pins on Scene 3 (Isometric Floating Archipelago)
      if (ct >= 10.5 && ct <= 14.7) {
        const a = Math.min(1, (ct - 10.5) / 0.4, (14.7 - ct) / 0.4);
        drawDioramaPin(ctx, 515, 118, 'Old Courtyard', '#ffd470', a);
        drawDioramaPin(ctx, 298, 286, 'Garden Beds', '#8ed468', a);
        drawDioramaPin(ctx, 534, 378, 'Campfire', '#ff8c42', a);
      }
    },
  });
}
