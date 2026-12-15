# 03 · Lyric Alignment, Cinematography & Finale Archetypes (v4.1)

Read during Phase 3 (storyboarding) and Phase 5 (coding `scenes.js`) to keep visuals tightly married to music and rhythm.

---

## 1. Dual Lyric × Story Alignment Table

Every storyboard presented to the user **must have 5 columns**:
`Timestamp` | `Single-Line Lyric` | `Core Story Moment` | **`Lyric Visual Anchor (Required)`** | `Viewpoint & Camera Move`

- **Dual-Binding Rule**: Even during concrete personal memories, weave the lyric's imagery or emotional shift into lighting, weather, props, or particles (dawn → `drawPixelGodRays`; rain → `drawCinematicRain` + puddle mirror; sunset/doves → golden sky + `drawPeaceDove`; chorus lift → cold-to-warm light burst).
- **Opening Breath**: Give the intro `4–6s` of cinematic fade-in and staggered title reveal — never slam into cluttered UI at `t = 1s`.
- **Micro-Choreography**: Break key emotional beats (passing & opening a letter, stepping closer for a photo, opening a door to flood a room with light) into **2–3 continuous animation beats**. Any shot longer than `4.5s` must progress across `Beat 1 → Beat 2 → Beat 3`.

---

## 2. Living Micro-Motion, Camera Choreography & Accelerando Editing

1. **≥ 4 Independent Ambient Motions per Shot**: Flowing streams, drifting clouds/mist, swaying vines/grass/hair, pulsing lanterns, falling petals/sparks/rain/doves.
2. **Declarative Cinema Camera (`SCENE_SHOTS` + `composeCameraFX`)**:
   - Export `SCENE_SHOTS` and `getCameraFX(t)` from `scenes.js`, alternating `zoomIn`, `zoomOut`, `panLeft`, `panRight`, and `driftUp` across consecutive shots so the film never feels like a locked-tripod slideshow.
   - **IMAX Climax Reveal**: Frame buildup acts in `2.35:1` cinema letterbox (`barH: 40–44`), then fire `climaxTime` on the main chorus drop — triggering golden `flashAlpha`, damped bass `shake`, and expanding letterbox bars `barH: [44, 0]` into full `16:9` IMAX.
3. **Accelerando Editing Curve (Essential for Epic/Hype MVs)**:
   - Act 1 (Setup): `2.5–3.5s / shot`;
   - Act 2 (Momentum): `1.6–2.2s / shot`;
   - Pre-Chorus Ramp (final 5s before drop): `0.8–1.1s / shot` beat-synced flash cuts straight into the IMAX release.
4. **Single-Line Subtitles**: Strictly one short phrase per entry in `lrc.js`. `drawSubtitleOverlay` automatically lifts text clear of `barH`.

---

## 3. Seven Proven Mid-Film Scene Recipes

1. **Poetic Abstract Opening (0–8s)**: Drifting cosmic speck zooming into a tiny planet, velvet radial-dithered clock tower (`drawAnalogClock`), or misty cloud archipelago — avoids clashing with street scenes later.
2. **Elevated Solitude**: Keep clean twilight-mauve lighting (no muddy gray filter); express loneliness via composition (an empty second chair across steaming rice, solitary crosswalk headlights).
3. **High-Contrast Breakthrough (5–6s)**: `2.5s` cool indigo low point → second lead opens the door flooding warm gold → beat-cut into sunlit alpine valley or coastal hike.
4. **Niwa 2.5D Archipelago Transition (4–6s)**: Condense an entire campus, hometown, or neighborhood into a lush floating isometric island with waterfall, garden beds, pond, courtyard houses, and `drawDioramaPin` pills.
5. **Rainy-Night Mirror Slow Shot (4–6s)**: 80/20 indigo/warm storefront + receding side alley + `applyPuddleReflection` + shared yellow umbrella.
6. **Classic Film Homage**: Recreate favorite movie moments using the real protagonists' exact hair and faces (e.g., twilight seaside *La La Land* 3-beat dance, rooftop brick wall + floating memory Polaroids, sunset staircase glance).
7. **Rapid Memory Montage (4 cuts × 1.8–2.5s)**: Cafe toast → cinema screen showing real movie title → neon street corner → KTV chorus — ideal right before the final chorus.

---

## 4. Six Personalized Cinema Finale Archetypes (Tailor to Each Story!)

Every person's story deserves an ending that feels uniquely theirs — offer or tailor from these **6 equal archetypes** (or co-create a bespoke one) rather than defaulting to a single repetitive ending:

- **Archetype A · Twilight Viaduct Train / Ferry into Horizon**: IMAX letterbox opens onto a glowing coastal stone viaduct as a warm-lit pixel train glides over the sunset sea while protagonists watch lanterns and fireworks rise from a fairy-lit terrace.
- **Archetype B · Polaroid Eject & Develop**: Sunset silhouettes → push-in peace-sign turn → warm shutter flash → retro Polaroid camera smoothly ejecting and developing the photo using lossless `pb.buf32.slice(0, slotY * W)` masking.
- **Archetype C · Home Window Pull-Out**: Pull back from a warm indoor hug/toast out through the window to reveal the whole snow-dusted or starlit apartment building, with that one warm window glowing in the night.
- **Archetype D · 35mm Filmstrip / Storybook Close**: Scroll a horizontal 35mm filmstrip of 4–6 miniature highlight frames from the MV, or gently close an illustrated scrapbook over pressed flowers and the date.
- **Archetype E · Drift-Up Sky Archipelago / City Skyline**: Slowly tilt upward (`driftUp`) past rooftops and blossoms into an expansive starry or dawn sky for the title card and dedication.
- **Archetype F · Ensemble Earth & Dawn Doves (Mode B)**: Diverse cast holding hands around a glowing Earth (`pose: 'none'` + external linked arm arcs) surrounded by ascending sky lanterns and peace doves.
