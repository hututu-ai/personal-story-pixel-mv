---
name: personal-story-pixel-mv
description: >-
  Director-grade v4.1 workflow and modular 480x270->1080p code-driven pixel-art
  cinema engine for crafting Music Videos (MV) synced to real audio and lyrics.
  Zero AI-video lottery: deterministic Canvas pixel-buffer rendering with
  PixelCore 6-plane depth, palette snapping, rainy-night planar puddle
  reflections, Niwa 2.5D floating archipelago dioramas, dynamic camera & IMAX
  climax reveals, 100% contact-sheet visual QC, and zero-server offline preview
  packaging. Routes cleanly across Personal Story, Epic/Ensemble Tribute, and
  Diorama Visual Poem genres. Triggers on: pixel art music video, pixel MV,
  personal story mv, make a music video for a song, lyric music video,
  做像素MV, 像素风MV, 音乐MV, 给闺蜜/朋友/对象做MV, 定制MV, 用这首歌做个MV.
---

# Personal Story Pixel MV Studio (v4.1)

Turn any song and real-life story, tribute, or visual poem into a **deterministic, pure-code 1080p painterly pixel-art Music Video** — zero AI-video gacha, 100% consistent characters, frame-accurate lyric sync, and studio-grade visual QC from the first draft.

> **Language-Mirroring Rule**: Always interview the user, write storyboards, render lyrics/titles, and communicate in the **user's own language** (English, Chinese, Japanese, etc.).

---

## 1. Genre Routing (Choose Mode Before Phase 1)

Pick the matching creative mode first so you never force a couple-story interview onto an epic ensemble or visual poem:

| Mode | Best For | Pacing & Visual Focus |
| --- | --- | --- |
| **Mode A · Personal Story Feature** | Best friends, couples, birthdays, anniversaries, proposals, indie memories | 15–45 shots; mandatory character look-dev sign-off, real-landmark research, restrained pixel bubbles, personalized cinema finale |
| **Mode B · Epic / Ensemble Tribute** | Social awareness, charity anthems, community tributes, hype montages | 35–48 tight beat-synced shots; accelerando editing curve, zero speech bubbles, diverse multi-ethnic cast, `2.35:1 → 16:9` IMAX climax reveal |
| **Mode C · Diorama / Visual Poem** | Pure song atmosphere, campus/hometown map, city night walks, lo-fi visuals | 12–25 shots; PixelCore 6-plane landscapes, rainy-night planar puddle reflections, Niwa 2.5D floating archipelago dioramas, minimal map-pin pills |

> Load `references/` progressively per phase — do not dump all details into context at once.

---

## 2. Seven-Phase Quality Gate Workflow

```text
Phase 1  Genre Routing & Director Discovery  ──▶  read references/01-director-modes.md
   ↓
Phase 2  Audio Extraction & 0.1s Listening Calibration (never guess timestamps!)
   ↓
Phase 3  Lyric × Visual Dual-Aligned Storyboard + Real-Landmark Web Research (user approval)
         ──▶  read references/03-cinematography-editing.md
   ↓
Phase 4  Initialize Unified v4.1 Engine (templates/) + Character Look-Dev Sign-Off (Mode A gate!)
   ↓
Phase 5  Build Full Scenes & Camera Choreography (split long MVs into scenes_act*.js)
         ──▶  read references/02-visual-bible.md
   ↓
Phase 6  100% Every-Scene Visual Self-Audit (--contact-sheet / --stills-only -> polish to 9.5+/10)
         ──▶  read references/04-qc-and-bugbook.md
   ↓
Phase 7  Native 1080p 30fps MP4 Render + ffprobe Verification + Optional Offline Preview Handoff
```

---

## 3. Core Engine Architecture & Commands

1. **Unified Modular Engine (`templates/core/`)**:
   - Copy `templates/` into the project workspace. Default resolution is **`480×270` (`4×` exact integer upscale to 1080p)**; for chunkier retro pixels, switch `RESOLUTION_MODE = 'retro'` (`320×180`, `6×`) on line 1 of `core/engine.js` — 100% API parity.
   - Modules:
     - `core/engine.js` — Unified `PixelBuffer`, FBM noise, polygon raster/shadow, Bayer dithering, `blitScaled()`.
     - `core/atmosphere.js` — `applyAdditiveBloom`, true planar `applyPuddleReflection`, `drawCinematicRain`, stepped `drawPixelGodRays`, `snapToPalette`, Bayer `drawStippledMistField`, `drawPixelFireAndSmoke`, `drawFloatingLantern`.
     - `core/world.js` — 10 curated palettes, 6-plane `drawFacetedMountainRange`, `drawWindingStream`, 4-tone `drawSculptedFoliage`/`drawCoastalPine`, `drawOverhangingTreeFrame`, Niwa `drawIsoDioramaIsland`, `drawIsoTiledHouse`, `drawIsoGardenPlot`, `drawIsoPond`, `drawIsoGate`, `drawIsoSakuraTree`.
     - `core/characters.js` — Generic palette-driven cast (`SKIN_TONES`, back-hair-first, 1px hollow glasses, `pose: 'none'` for hand-holding chains, grounded non-bouncing animation, `drawCharacterZoom()` integer-scale close-ups).
     - `core/cinema.js` — Declarative `composeCameraFX`, `2.35:1 → 16:9` IMAX letterbox, `drawPixelBubble`, `drawDioramaPin`, single-line `drawSubtitleOverlay`.
2. **Audio Extraction & 0.1s Calibration (Phase 2)**:
   ```bash
   ffmpeg -y -i "<source_media>" -vn -c:a aac -b:a 192k "<workspace>/song_audio.m4a"
   ```
   Slice into 25–30s 16kHz mono MP3 chunks in `scratch/` and listen directly via `read_file` to align every single-line lyric in `lrc.js` to **0.1s**.
3. **100% Visual QC Gate (Phase 6)**:
   ```bash
   rm -rf preview_frames && python3 render_mv.py --stills-only --contact-sheet
   ```
   Inspect **every single scene** via `read_file` (never sample only 3 frames!) and fix all flaws before rendering video.
4. **Native 1080p MP4 & Zero-Server Offline Preview (Phase 7)**:
   ```bash
   python3 render_mv.py --fps 30 --duration <seconds> --audio "<workspace>/song_audio.m4a" --out "<workspace>/<title>_pixel_mv.mp4"
   python3 render_mv.py --build-preview   # 1-second zero-server offline_preview.html
   ```
   Run full MP4 renders in the background (`NotificationTimeoutSeconds: 600`, no polling). Verify output with `ffprobe` + extract 2 real MP4 frames to inspect compression sharpness.

---

## 4. Eight Non-Negotiable Rules

1. **Research Real Places, Never Reuse Templates, Personalize Finales**: Search real landmarks, campuses, apps, shops, singers, and pet breeds with `search_web` before coding. Never make different rooms/stages look identical, avoid repetitive temple-column stages, and tailor each MV's ending from the 6 finale archetypes (never stamp the same cliché ending onto everyone).
2. **Dual Lyric × Story Binding**: Every scene must echo the current lyric's concrete imagery or emotional shift through lighting, weather, props, or particles. Strictly **one short phrase per subtitle line**.
3. **Verify Real Chronology & Privacy Boundaries**: Confirm causal event order, who said which quote, and the exact closing intent (pure keepsake vs. birthday vs. proposal — never inject unrequested proposal wording).
4. **Grounded Natural Acting**: Never apply mechanical idle bouncing (`Math.sin(t * 8)`) or sliding glides. Always use `drawCharacterZoom()` for close-ups/mirrors so characters stay 100% identical.
5. **Crisp Painterly Depth, Zero Empty Void**: Outdoors need 6-plane depth + sculpted trees + textured ground + foreground framing; rainy nights need `Dry Base + applyAdditiveBloom + applyPuddleReflection`; dioramas need full-viewport density + background archipelago/clouds; bounded windows MUST use `ditherRect()` (never `ditherSky()`).
6. **Living World & Dynamic Camera**: Include ≥ 4 independent ambient micro-motions per shot and choreograph `SCENE_SHOTS` + `composeCameraFX()` to eliminate static slideshow feel.
7. **Single-Scope Bundle Hygiene**: `render_mv.py` strips `import/export` and concatenates all `.js` files into one `<script>` scope — never declare duplicate top-level identifiers across files.
8. **Self-Audit 100% Before Delivery**: Fix every visual defect in `references/04-qc-and-bugbook.md` yourself before showing the final render to the user.

---

## 5. Reference Manuals (Load On Demand)

- [references/01-director-modes.md](./references/01-director-modes.md) — Genre discovery interviews, timeline checks, real-landmark research protocol, and look-dev gate (Phases 1 & 4)
- [references/02-visual-bible.md](./references/02-visual-bible.md) — 6 orthogonal visual pillars: 6-plane depth, palette/light sharpness, sculpted nature, rainy-night reflections, rich Niwa 2.5D dioramas, and acting (Phase 5)
- [references/03-cinematography-editing.md](./references/03-cinematography-editing.md) — Dual lyric alignment, accelerando editing curves, `composeCameraFX` & IMAX reveals, 8 scene recipes & 6 finale archetypes (Phases 3 & 5)
- [references/04-qc-and-bugbook.md](./references/04-qc-and-bugbook.md) — Phase 6 100% contact-sheet QC workflow & 13-bug rendering defense table (Phase 6)
