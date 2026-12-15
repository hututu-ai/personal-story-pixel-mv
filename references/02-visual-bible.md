# 02 · Pixel Cinema Visual Bible (6 Orthogonal Pillars · v4.1)

Read before coding `scenes.js` / `scenes_act*.js`. Every rule maps directly to `templates/core/` with zero contradictions.

---

## Pillar 1 · Six-Plane Depth Architecture (No Flat Sticker Stages)

Never reduce an outdoor shot to "flat blue sky + flat green strip". Stack 6 distinct depth planes back-to-front:
1. **Plane 0 · Velvet Sky & Flat-Bottomed Clouds**: `pb.ditherSky(0, horizonY, stops, 14)` + `drawPainterlyCloud` (zero black outlines, zero vertical seams) + optional `drawStarfield` / `drawCraterMoon` / `drawSkyWisps`.
2. **Plane 1 · Faceted Directional-Normal Mountains**: `drawFacetedMountainRange` applying Shape × Normal × Material — warm sunlit left facets vs. cool shadow right facets + horizontal valley mist ribbon.
3. **Plane 2 · Atmospheric Far Woods / Skyline / Still Lake**: Low-saturation cool-teal ridge or `drawSkylineSilhouette` (1px skylight roof rim + sparse warm windows).
4. **Plane 3 · Midground Focal Landmarks**: Prefer **2.5D diagonal perspective** or a **narrowing side alley** beside main buildings rather than a flat wall spanning 100% width.
5. **Plane 4 · Zero-Blank Textured Ground & Leading Lines**:
   - Meadows require diagonal warm-sun vs. cool-shade bands + `drawWindingStream` or `drawCobblePath` + `drawGrassTuft` / `drawWildflower`;
   - Interiors forbid bare walls + oversized beds/tables: always add wall paneling/art, exterior window depth (using **`pb.ditherRect`**, never `ditherSky`!), natural furniture proportions, and warm light cones.
6. **Plane 6 · Extreme Foreground Vignette Frame**: Add `drawOverhangingTreeFrame` (dark corner trunk + sculpted canopy + swaying vines + fairy lights) or `drawForegroundGrass` to lock in cinema depth.

---

## Pillar 2 · Hue-Shifted Palettes & Lighting Tool Discipline

Clear division of labor so lighting stays crisp and never turns muddy gray:
- **Hue-Shifted Selective Outlines (Never Pure `#000000`)**: Night/character outlines use `#23192e` / `#1a1433`; wood/gold uses `#5c3c1e`; clouds and petals have **no dark outline**.
- **Curated Palettes (`PALETTES`)**: Keep cohesive warm/cool contrast across acts and finish every frame with `pb.applyFilmVignette(0.16)`.
- **Right Lighting Tool for Each Job**:
  1. **Diagonal sunbeams / window shafts** → `drawPixelGodRays(pb, ..., quantSteps=3)` (2–4 crisp stepped pixel bands, never blurry airbrush fog).
  2. **Lanterns / warm windows / signs / lanterns / fire warming nearby walls** → `applyAdditiveBloom` (brightens warmly while keeping brick/wood texture sharp).
  3. **Mist / pollen / smoke / valley haze** → `drawStippledMistField` (4×4 Bayer halftone dot screen).
  4. **Smooth low-contrast skies & walls** → `pb.ditherSky` (full-width sky ONLY) or `pb.ditherRect` (bounded rectangles).
  5. **Ultra-crisp indie-game finish (*Celeste / Eastward / PixelCore*)** → Optional final pass `snapToPalette(pb, paletteHexArr, { dither: 10 })`.

---

## Pillar 3 · 4-Tone Sculpted Nature & Unified Cast Shadows

- **Ban Cheap Circle Trees**: Use `drawSculptedFoliage`, `drawCoastalPine`, or `drawIsoSakuraTree` (5 hue-shifted foliage steps + gnarled trunk + root grass tufts) and `drawSculptedRock`.
- **Single Global Light Direction**: Every tree, building, prop, pet, and character casts cool hue-shifted multiply shadows (`pb.castEllipseShadow` / `pb.shadePoly`) in the same direction so subjects feel firmly grounded.
- **Strictly Horizontal Water Reflections**: Lake/sea ripples use low-frequency X × high-frequency Y streaks — **never `sin(x + y)` diagonal barber-pole stripes**.

---

## Pillar 4 · Rainy Night `Dry Base × Atmospheric Post-Pass`

Build night, rain, and waterfront scenes in two distinct passes:
1. **80/20 Cool-to-Warm Dry Base**: Dedicate ~80% of the frame to deep indigo, slate, and dark timber, letting ~20% warm windows, lanterns, and neon signs pop. Carve a receding side alley next to main storefronts and add 1px cool wet-skylight specular rims along eaves and curbs.
2. **Physical Pixel-Buffer Post-Pass**:
   - Call `applyAdditiveBloom` on warm light sources first (so reflections capture the glow);
   - Call `applyPuddleReflection(pb, cx, cy, rx, ry, reflectAxisY, t)` on wet stone floors for **true pixel-buffer vertical mirror reflections** with sine-wave ripple distortion and raindrop rings;
   - Finish with `drawCinematicRain(pb, t, { warmZones })` for multi-depth tapered rain streaks that tint gold near lamps and splash off eaves/pavement.

---

## Pillar 5 · Rich Niwa 2.5D Isometric Archipelago Dioramas (Zero Lonely Void!)

Break side-scroller viewpoint fatigue with 1–2 **2.5D isometric diorama shots** for campuses, hometowns, or memory maps — obeying the **Anti-Empty Diorama Rule**:
- **Never strand a tiny geometric green diamond in 65% blank blue sky!**
  - **Fill the background world**: Layer a golden-cerulean horizon, distant misty mountains (`drawFacetedMountainRange`), **satellite floating islets** with tiny trees/waterfalls on left & right, multi-tier sea of clouds (`drawPainterlyCloud`), and soaring birds.
  - **Fill 70–85% of viewport width with dense village ecology**: Use `drawIsoDioramaIsland(..., { waterfall: true })` (organic cliff overhang + cascading waterfall + sun/shade grass bands + wildflowers) populated with **multi-building clusters** (`drawIsoTiledHouse` + `drawIsoGate`), a **hero-scale giant sakura/oak tree with deep shadow pool** (`drawIsoSakuraTree` `scale ≥ 1.4`), **plowed garden beds (`drawIsoGardenPlot`)**, and a **turquoise lily-pad pond (`drawIsoPond`)**.
- Add `drawPixelFireAndSmoke` for campfires/drama, `drawStippledMistField` for sunlit pollen shimmer & cliff-base valley mist, and `drawDioramaPin` for unobtrusive 10–11px landmark badges.

---

## Pillar 6 · Grounded Acting, Exact Close-Ups & Restrained Overlays

- **Zero Mechanical Bouncing or Sliding**: `drawCharacter` keeps feet planted with gentle breathing or natural `walk` / `wave` / `peace` / `holdRight` / `sit` poses. Pass `pose: 'none'` when drawing external linked hand-holding chains to prevent four-arm glitches.
- **100% Consistent Close-Ups**: For mirrors, portraits, and reactions, always use `drawCharacterZoom(pb, cx, footY, spec, opts, 2|3)` to integer-scale the exact same character buffer.
- **Long-Distance Calls**: Prefer cinematic **dual-room split screens** (sharing the same sunset/moon outside) over clunky black phone boxes.
- **Restrained Text**: Omit top-right chapter watermarks by default; only add `drawPixelBubble` when dialogue adds real charm, verifying speaker side and `tailDir`.
