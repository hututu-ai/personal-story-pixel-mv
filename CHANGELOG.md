# Changelog

All notable changes to **`personal-story-pixel-mv`** are documented in this file.

## [v4.1.0] - 2026-12-15 (Global Launch Edition)

### Added & Changed
- **English-First Global Documentation & Bilingual Support**: Rewrote `README.md`, `SKILL.md`, and all 4 `references/01..04.md` manuals in crisp English with a Language-Mirroring Rule (automatically matching English, Chinese, Japanese, etc.), while preserving full Chinese documentation in `README.zh-CN.md`.
- **Cross-Platform Template Internationalization**: Localized `templates/lrc.js`, `templates/index.html`, and `templates/render_mv.py` (`offline_preview.html`) to English and added cross-platform Chrome/Edge/Chromium auto-detection for **macOS, Windows, and Linux**.
- **Zero-Copyright 1080p Showcase Media**: Replaced the 24 MB copyrighted demo audio track with a 100% original, pure-code 20s 1080p showcase (`assets/v4_showcase_1080p.mp4`), lightweight 2.3 MB nearest-neighbor highlight GIF (`assets/v4_showcase.gif`), and 2×2 showcase grid (`assets/v4_showcase_grid.png`).
- **Enriched Niwa 2.5D Archipelago & 6 Personalized Finale Archetypes**: Added `drawIsoGardenPlot`, `drawIsoPond`, `drawIsoGate`, cliffside waterfalls, and satellite floating islets to `core/world.js`; upgraded Scene 4 to an IMAX Twilight Viaduct Train & Lanterns finale and expanded `03-cinematography-editing.md` with 6 equal, personalized finale archetypes.

## [v4.0.0] - 2026-12-15

### Changed (Full Architecture Overhaul)
- **Unified Modular Core Engine (`templates/core/`)**: Eliminated the legacy `engine.js` / `engine_hd.js` dual-track split and silent fallback bug. Rebuilt into 5 clean orthogonal modules (`core/engine.js`, `core/atmosphere.js`, `core/world.js`, `core/characters.js`, `core/cinema.js`) defaulting to `480×270` (`4×` → 1080p) with a single-line `RESOLUTION_MODE = 'retro'` (`320×180`, `6×`) toggle and 100% API parity.
- **Generic Palette-Driven Character System (`core/characters.js`)**: Removed all legacy hardcoded project characters; added back-hair-first layering, 1px hollow glasses, `pose: 'none'` for hand-holding chains, grounded non-bouncing animation, and `drawCharacterZoom()` integer-scale close-ups via `PixelBuffer.blitScaled()`.
- **4-Scene Flagship Starter Showcase (`templates/scenes.js`)**: Replaced the legacy v1 starter with a live 20-second `480×270` cinema showcase covering all 4 visual pillars (PixelCore 6-Plane Alpine Valley, Rainy Indigo Alley with True Puddle Reflection, Niwa 2.5D Floating Isometric Memory Island, and IMAX Climax → Polaroid Lossless Eject Finale).
- **100% Preview-to-Render Parity & Contact Sheet QC (`templates/index.html`, `templates/render_mv.py`)**: Wired `getCameraFX(t)`, letterbox bars, beat flash, and `SCENE_SHOTS` jump menu into both `index.html` and offline preview; added `python3 render_mv.py --contact-sheet` for zero-dependency timestamped QC grids.
- **Streamlined `SKILL.md` + 4 Orthogonal Reference Guides (`references/01..04`)**: Introduced 3-mode Genre Routing (Personal Story / Epic Ensemble / Diorama Visual Poem), distilled overlapping v1–v3.3 rules into 6 non-contradictory visual pillars, and consolidated the 12-bug rendering defense table.

## [v3.3.0] - 2026-12-15

### Added
- **Niwa-Inspired 2.5D Isometric Floating Diorama & Stippled Atmosphere Engine** in `templates/engine_hd.js`:
  - `pb.isoProject(u, v, z, ...)` — 2:1 isometric coordinate projection helper.
  - `pb.drawIsoDioramaIsland(...)` — Floating 2.5D isometric memory-island cutaway with jagged layered cliff faces dropping into valley mist, FBM organic grass shading, and dense 1px wildflower speckles.
  - `pb.drawIsoTiledHouse(...)` — Isometric dark-tiled-roof house with parallel tile ridges, bright silver top ridge highlight, deep shadowed eaves, and warm glowing interior doorway.
  - `pb.drawStippledMistField(...)` — Tactile 4×4 Bayer halftone dot-screen mist, sunlit pollen haze, and floating cloud plumes (no blurry smooth alpha wash).
  - `pb.drawPixelFireAndSmoke(...)` — Multi-tongue organic pixel fire (`#fff4a6 → #ff9a2e → #d93d1e`), floating embers, and wind-drifted Bayer-stippled smoke plumes.
- **Aesthetics Law 16 (`Niwa 2.5D 轴测箱庭浮岛 × 网点薄雾 × 像素焰烟`)** in `references/pixel-art-aesthetics-guide.md` and updated `SKILL.md` (`v3.3`) with isometric memory-map viewpoint variety and minimal translucent map-pin badges.

## [v3.2.0] - 2026-12-15

### Added
- **PixelCore-Inspired Living World & Palette-Snapping Engine** in `templates/engine_hd.js` (`480×270`) and `templates/engine.js` (`320×180`):
  - `pb.snapToPalette(paletteHexArr, opts)` — Snaps computed lighting, bloom, and volumetric beams back to a curated hue-shifted retro palette with subtle 4×4 Bayer dithering (eliminates blurry "AI gradient" softness).
  - `pb.drawPixelGodRays(x0, y0, x1, y1, w0, w1, hex, strength, quantSteps)` — Crisp discrete pixel-stepped diagonal sunbeams instead of smooth airbrushed alpha fog.
  - `pb.drawFacetedMountainRange(baseY, peaks, opts)` — Directional-normal faceted snow/alpine peaks (warm sunlit left facets vs cool shadow right facets + horizontal valley mist ribbon).
  - `pb.drawWindingStream(pts, startW, endW, t, opts)` — 2.5D S-curve widening stream with scrolling foam streaks and dark mossy banks.
  - `pb.drawOverhangingTreeFrame(side, t, opts)` — Plane-6 extreme foreground dark tree trunk, overhanging multi-tier canopy, wind-swaying vines, and corner fairy-light branch framing.
- **Cinema Camera & IMAX Climax Engine** in `templates/render_mv.py`:
  - Automatic optional `getCameraFX(t)` hook in both headless MP4 rendering and double-click offline HTML player — supports Ken Burns zoom/pan/drift, beat-synced golden impact flashes, bass micro-shake, and theatrical `2.35:1 → 16:9` IMAX letterbox expansion on chorus drops (100% backward-compatible).
- **Aesthetics Laws 14 & 15** (`references/pixel-art-aesthetics-guide.md`) and **v3.2 Visual QC Gates** (`references/visual-craft-checklist.md`, `SKILL.md`): 6-plane depth stack, Shape-Form-Material thinking, ≥ 4 independent ambient micro-motions per shot, anti-"flat class-photo lineup", rapid accelerando editing curve, and `ditherSky` vs `ditherRect` window-mask safety.

## [v3.1.0] - 2026-12-11

### Added
- **Dry Base × Atmospheric Post-Pass Shaders** in both `templates/engine.js` (`320×180`) and `templates/engine_hd.js` (`480×270`):
  - `pb.applyAdditiveBloom(cx, cy, radius, hex, intensity)` — Screen/Additive warm light bleed over wood/brick textures without washing details gray.
  - `pb.applyPuddleReflection(cx, cy, rx, ry, reflectAxisY, t, opts)` — Real pixel-buffer vertical mirror reflection inside an organic FBM puddle mask, with per-row sine wave distortion, luma-preserving night-water tint, wet curb highlight, and expanding raindrop ripples.
  - `pb.drawCinematicRain(t, opts)` — Multi-depth slanted rain streaks (head-to-tail alpha taper, automatic golden tint inside `warmZones`) + roof/ground V-shaped splash sparks.
- **Aesthetics Law 13 (`Dry Base × 物理大气后处理`)** in `references/pixel-art-aesthetics-guide.md`, plus QC gates in `SKILL.md` and `references/visual-craft-checklist.md`.
- **v3.1 Live Showcase Comparison**: `assets/compare_rainy_night_v31.png` generated directly from `templates/engine_hd.js`.
- **GitHub Community Templates**: Issue templates for MV Showcases, Bug Reports, and Feature/Recipe Requests.

## [v3.0.0] - 2026-12-11

### Added
- **Default Full-Film Painterly Light & Shadow Engine**: Upgraded `templates/engine.js` with native 1D/2D Value Noise & FBM, `fillPoly`, `shadePoly`, and `castEllipseShadow`; added `templates/painterly_kit.js` for sculpted multi-tier foliage, organic clouds, grass tufts, wildflowers, and swaying foreground grass silhouettes.
- **Zero-Setup Offline Client Preview Builder**: Added `render_mv.py --build-preview` to bundle all JS modules into a single double-click offline HTML player (`双击直接预览MV.html`) with no local server needed.
- **Commercial Long-Form Production Lessons Codified**:
  - Lyric-visual dual-binding storyboard column.
  - Mandatory real-world reference research before drawing landmarks, universities, apps, or pets; zero template copy-pasting across distinct scenes.
  - Pre-production hero character turnaround approval gate & natural choreography (eliminating robotic vertical hopping / horizontal sliding).
  - 100% every-scene self-QC gate covering polygon ordering, slope seams, physical common sense, and speech-bubble speaker alignment.

## [v2.0.0] - 2026-12-11

### Added
- **HD `480×270` (`4×` → `1920×1080`) Painterly Pixel Engine (`templates/engine_hd.js`)** with 2.5D perspective, diagonal light/shadow bands, cast shadows, sculpted foliage, and horizontal water reflections.
- **12 Pixel-Art Aesthetics Laws** in `references/pixel-art-aesthetics-guide.md`.
- **6× Faster Offline Renderer** in `templates/render_mv.py` via direct `canvas.toDataURL("image/png")` capture (`45–53 fps`).
- **Before/After 1080p Comparison Gallery** (`assets/compare_chengde.png`, `compare_island.png`, `compare_stockholm.png`).

## [v1.0.0] - 2026-12-06

### Added
- Initial public release of `personal-story-pixel-mv` Agent Skill: 7-phase director workflow, 0.1s audio-synced single-line lyric calibration, `320×180` 4×4 Bayer dithering engine, 8 curated palettes, universal chibi sprite library, golden 3-act starter template, and 104s 1080p demo MV (`assets/demo_take_me_away_mv.mp4`).
