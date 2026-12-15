<div align="center">

**English · [简体中文](./README.zh-CN.md)**

# 🎬 Personal Story Pixel MV Studio

**Zero AI-video lottery. Turn any song & story into a deterministic, pure-code 1080p painterly pixel-art Music Video — powered by an Agent Skill.**

[![Version](https://img.shields.io/badge/Version-v4.1.0-ff9f43?style=for-the-badge)](./CHANGELOG.md)
[![Agent Skill](https://img.shields.io/badge/Agent_Skill-Claude_Code_%7C_Codex_%7C_Antigravity_%7C_Cursor-7c5cff?style=for-the-badge)](./SKILL.md)
[![Output](https://img.shields.io/badge/Output-1920x1080_30fps_MP4-ff7aa8?style=for-the-badge)](#what-it-renders-pure-code-zero-ai-video-api)
[![License: MIT](https://img.shields.io/badge/License-MIT-ffd24c?style=for-the-badge)](./LICENSE)

<br />

<img src="./assets/v4_showcase.gif" alt="Personal Story Pixel MV Studio v4.1 — 100% Code-Driven Pixel Cinema Showcase" width="820" />

<br />

**▶️ [Watch / Download Full 20s 1080p 30fps Showcase (`v4_showcase_1080p.mp4`)](./assets/v4_showcase_1080p.mp4)**

<sub>Every single pixel above is rendered procedurally in HTML5 Canvas (<code>480×270</code> native pixel buffer integer-scaled <code>4×</code> to <code>1920×1080</code>) with zero external sprites, zero generative-video APIs, 100% character consistency, and timestamp-exact editing.</sub>

</div>

---

## ✨ Why Code-Driven Pixel MVs?

AI video generators struggle with multi-minute music videos: faces drift every 4 seconds, lyrics desync, and tweaking a single detail forces re-rolling the entire clip.

**`personal-story-pixel-mv`** solves this by giving your coding agent (Claude Code, Codex, Antigravity, Cursor) a **complete director workflow + modular pixel-cinema engine**:

- **100% Deterministic & Editable**: Want to change a jacket color at `0:42`, add a cat under the awning, or adjust a lyric by `0.1s`? Edit one line and re-render — everything else stays pixel-identical.
- **Zero External Video APIs or Sprite Packs**: Pure JavaScript `PixelBuffer` + Python Playwright + FFmpeg. Runs offline on macOS, Windows, and Linux.
- **Built-In Visual Craft**: Includes 6-plane depth landscapes, stepped pixel god-rays, palette snapping, rainy-night planar puddle reflections, Niwa-style 2.5D floating archipelago dioramas, dynamic cinema camera (`2.35:1 → 16:9` IMAX reveals), and automated 100% contact-sheet visual QC.
- **Works in Any Language**: The agent automatically mirrors your language (English, Chinese, Japanese, etc.) for discovery interviews, storyboards, and single-line lyrics.

---

## 🖼️ What It Renders (Pure Code, Zero AI Video API)

<div align="center">
  <img src="./assets/v4_showcase_grid.png" alt="4 Flagship Visual Pillars Rendered in 1080p" width="860" />
</div>

| Pillar | Built-In Engine Primitives (`templates/core/`) |
| --- | --- |
| **1. Six-Plane Alpine Depth** | Faceted directional-normal peaks (`drawFacetedMountainRange`), perspective S-curve stream (`drawWindingStream`), 4-tone sculpted trees, overhanging vine frame (`drawOverhangingTreeFrame`), crisp stepped god-rays (`drawPixelGodRays`) |
| **2. Rainy-Night Physical Reflections** | 80/20 indigo-to-warm lighting, `applyAdditiveBloom` light bleed (preserves brick/wood grain), true pixel-buffer vertical mirror `applyPuddleReflection` with raindrop ripples, multi-depth `drawCinematicRain` |
| **3. 2.5D Floating Archipelago Dioramas** | Organic cliff cutaways with cascading waterfalls (`drawIsoDioramaIsland`), timber-wainscot tiled houses (`drawIsoTiledHouse`), garden beds, lily-pad ponds, courtyard gates, Bayer halftone mist (`drawStippledMistField`), pixel fire & smoke |
| **4. Cinema Camera & Custom Finales** | Declarative `composeCameraFX` (zoom/pan/drift, beat flash, bass shake, `2.35:1 → 16:9` IMAX reveal) + 6 personalized finale archetypes (coastal viaduct train, home window pull-out, filmstrip, sky drift-up, ensemble Earth, Polaroid) |

---

## ⚡ Quick Install

### Option 1: One-Line Agent Skills CLI (`skills.sh`)
```bash
npx skills add hututu-ai/personal-story-pixel-mv
```

### Option 2: Direct Git Clone
```bash
# Universal path (Antigravity / Codex / Open Agent Skills)
git clone https://github.com/hututu-ai/personal-story-pixel-mv.git ~/.agents/skills/personal-story-pixel-mv

# Or Claude Code
git clone https://github.com/hututu-ai/personal-story-pixel-mv.git ~/.claude/skills/personal-story-pixel-mv
```

### Local Render Prerequisites (One-Time)
- **Python 3.9+** & **Playwright**: `pip install playwright` (auto-detects Chrome/Edge/Chromium on macOS, Windows, and Linux; or run `playwright install chromium`)
- **FFmpeg**: `brew install ffmpeg` (macOS) / `winget install Gyan.FFmpeg` (Windows) / `sudo apt install ffmpeg` (Linux)

---

## 🎬 How to Direct Your First MV

Open your AI coding agent in an empty folder and prompt naturally:

- **Personal Story / Gift MV (Mode A)**:
  > *"Use `personal-story-pixel-mv` to make a 90-second 1080p pixel-art music video for our anniversary using `/path/to/song.mp3`. Interview me first for our characters, real landmarks, and story beats."*
- **Epic / Community Tribute MV (Mode B)**:
  > *"Create a fast-paced, beat-synced pixel-art tribute MV for `/path/to/anthem.m4a` featuring a diverse global cast, dynamic camera moves, and an IMAX chorus reveal."*
- **Visual Poem / Lo-Fi Diorama (Mode C)**:
  > *"Build a cozy 60-second lo-fi pixel visual poem for `/path/to/beat.mp3` alternating rainy-night alley reflections and a 2.5D floating courtyard archipelago."*

### Seven-Phase Director Pipeline
```text
Phase 1  Genre Routing & Discovery   ──▶  Personal Story / Epic Ensemble / Visual Poem
Phase 2  0.1s Audio Calibration      ──▶  Extract audio & listen to slices for frame-accurate lyrics
Phase 3  Dual-Aligned Storyboard     ──▶  Lyric imagery × story beats + web research on real places
Phase 4  Engine Setup & Look-Dev     ──▶  Approve enlarged character sprites before building scenes
Phase 5  Modular Scene Production    ──▶  480×270 (or 320×180 retro) scenes + composeCameraFX()
Phase 6  100% Contact-Sheet QC Gate  ──▶  Auto-generate timestamped grid & fix all glitches first
Phase 7  1080p 30fps MP4 + Preview   ──▶  Render MP4 + build zero-server offline_preview.html
```

---

## 🛠️ 3-Second Local Verification

Verify your rendering setup right out of the box with the included 4-scene starter showcase:

```bash
cd templates

# 1) Render 4 flagship 1080p frames + a 2x2 timestamped QC contact sheet
python3 render_mv.py --stills-only --contact-sheet

# 2) Build a zero-server double-click offline HTML preview player
python3 render_mv.py --build-preview
```

---

## 📂 Repository Structure

```text
personal-story-pixel-mv/
├── SKILL.md                           # Main Agent Skill entry: 3 genre modes, 7 gates & 8 rules
├── README.md                          # English documentation
├── README.zh-CN.md                    # 简体中文文档
├── CHANGELOG.md                       # Version history (v1.0 → v4.1)
├── LICENSE                            # MIT License
├── references/                        # 4 orthogonal manuals loaded on demand
│   ├── 01-director-modes.md           # Discovery checklists & real-landmark web research protocol
│   ├── 02-visual-bible.md             # 6 pixel-cinema pillars (depth, light, nature, rain, diorama, acting)
│   ├── 03-cinematography-editing.md   # Lyric alignment, camera moves, IMAX reveals & 6 finale archetypes
│   └── 04-qc-and-bugbook.md           # 100% visual QC gate & 13-bug rendering defense table
├── templates/                         # Unified modular v4.1 pixel-cinema engine
│   ├── core/
│   │   ├── engine.js                  # Unified PixelBuffer (480×270 4× default; 320×180 6× toggle)
│   │   ├── atmosphere.js              # Additive bloom, planar puddle mirror, rain, god-rays, Bayer mist, fire
│   │   ├── world.js                   # 10 palettes, 6-plane landscape, sculpted trees, Niwa 2.5D archipelago
│   │   ├── characters.js              # Generic palette-driven cast, integer zoom close-ups & props
│   │   └── cinema.js                  # composeCameraFX, IMAX letterbox, pixel bubbles, map pins, subtitles
│   ├── lrc.js                         # Single-line lyric timeline & overlay
│   ├── scenes.js                      # 4-scene flagship showcase (Valley / Rainy Alley / Diorama / Train)
│   ├── index.html                     # Live interactive 1080p browser preview
│   └── render_mv.py                   # Cross-platform 1080p MP4 renderer, contact-sheet & offline builder
└── assets/                            # Royalty-free 1080p showcase media & before/after craft sheets
```

---

## 📝 License & Credits

Released under the [MIT License](./LICENSE). Pixel craft techniques draw inspiration from independent pixel cinema & procedural pixel engines (including *Time Machine*, *PixelCore*, and *Niwa*).

If this skill helped you craft a music video that moved someone, consider giving the repo a ⭐ Star!
