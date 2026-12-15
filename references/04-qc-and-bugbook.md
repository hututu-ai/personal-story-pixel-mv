# 04 · Phase 6 100% Visual QC Gate & 13-Bug Defense Table

**Hard Rule**: Never sample only 3 frames and declare victory, and never hand a buggy rough draft to the user to debug frame by frame!

---

## 1. Phase 6 Self-Audit Workflow

1. **Generate full-film still frames and timestamped QC contact sheet**:
   ```bash
   rm -rf preview_frames && python3 render_mv.py --stills-only --contact-sheet
   ```
   - Short films (≤ 12 shots): inspect `preview_frames/qc_contact_sheet.png` + zoom into key individual PNGs via `read_file`.
   - Long features (13–48 shots): pass timestamps covering **every scene** (and both halves of multi-beat scenes) and visually inspect 100% of them in batches.
2. **Score every frame on 5 gates (must reach ≥ 9.5/10 before Phase 7)**:
   - **Visual Richness**: Zero bare walls, flat green strips, circle trees, lonely floating rhombuses, or copy-pasted room templates.
   - **Zero Rendering Glitches**: Check against all 13 bugs below.
   - **Physical Sense**: Feet grounded on floor/steps, seated characters flush on chairs/saddles, cakes on tables (never on the floor), sensible furniture proportions.
   - **Characters & Overlays**: Faces/accessories unobstructed, consistent zoomed close-ups, single-line subtitles clear of letterbox bars, speech bubble tails pointing at the actual speaker.
   - **Lyric Alignment**: Bottom subtitle visibly echoed in the frame's lighting, props, or action.
3. **Fix any imperfect frame immediately and re-verify**. After rendering the final MP4, run `ffprobe` and extract 2 real MP4 frames via `ffmpeg` to confirm crisp encoding.

---

## 2. Thirteen High-Frequency Pixel Rendering Bugs (Symptom → Root Cause → Fix)

| # | Visual Symptom | Root Cause | Exact Fix |
| --- | --- | --- | --- |
| **1** | Wall or moon at window height gets wiped horizontally | Called full-width `pb.ditherSky()` inside a bounded window/screen | Always use **`pb.ditherRect(x, y, w, h, ...)`** for bounded windows, screens, and frames |
| **2** | Diagonal cast shadow collapses into a 1px line or bowtie | `pb.shadePoly` vertices crossed left-to-right | Keep all 4 vertices strictly clockwise/counter-clockwise; never invert bottom-edge X order with a minus sign |
| **3** | Dark corner gap under a sloped hill, lake, or ski run | Sky/lake/mountain loop `endY` stopped above the slope's lowest Y | Extend background sky/lake/mountains at least `4px` below `max(slopeY)` |
| **4** | Noticeable vertical seam down the middle of twin valleys | Hard conditional `px < mid ? L : R` switching ridge lighting | Blend across a ~50px center band with `smoothstep` + `lerp` |
| **5** | Lake or sea shows fake diagonal barber-pole stripes | Water ripple used `sin(px + py)` | Use strictly horizontal stretching (`valueNoise2d(px * 0.08, py * 0.80)` or per-row horizontal streaks) |
| **6** | Angled boardwalk planks spill onto adjacent sand/water | Planks painted without polygon bounds | Clip per-pixel against exact upper/lower diagonal edge inequalities |
| **7** | Hand-holding lineup characters sprout "four arms" | External connecting arms drawn while character also draws default arms | Pass **`pose: 'none'`** to `drawCharacter` whenever external linked arms are drawn |
| **8** | Character eyes look like solid dark sunglasses blocks | Glasses rendered as filled dark rectangles | Draw 1px hollow frames (4 edge lines + 1px bridge) leaving eye pixels open |
| **9** | Long hair covers front sweater, necklace, or bag strap | Torso drawn before back-hair mass | Draw strictly in order: **back hair → legs → torso & accessories → front hair/bangs** |
| **10** | Sky color-bands above camera while Polaroid photo ejects | Masked ejected photo by repainting half the sky | Snapshot `savedTop = pb.buf32.slice(0, slotY * W)` before drawing photo, then restore with `pb.buf32.set(savedTop, 0)` |
| **11** | Standing characters bounce up/down or slide sideways | Applied `Math.sin(t * 8)` to idle Y or moved X without walk cycle | Keep idle feet grounded (gentle 1px breath only); pair horizontal movement with `pose: 'walk'` |
| **12** | Macro hand close-up looks like crude "sausage fingers" | Built fingers out of oversized `thickLine` strokes | Use medium-close full character interaction or carefully shaded polygonal hands |
| **13** | 2.5D isometric diorama feels empty in a blank blue void | Tiny island with 1 house stranded in 65% plain sky gradient | Scale hero island to 70–85% width, add **distant mountains + satellite islets + sea of clouds + cliff waterfall**, and fill island with **building cluster, gate, garden beds, pond & hero giant tree** |
