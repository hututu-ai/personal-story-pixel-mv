# Changelog

All notable changes to **`personal-story-pixel-mv`** are documented in this file.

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
