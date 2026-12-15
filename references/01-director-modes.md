# 01 · Director Modes, Discovery & Real-Landmark Research Protocol

Align facts, chronology, character looks, and real landmarks in one concise round before writing code — this alone eliminates 80% of rework.

---

## 1. Mode-Specific Discovery Checklists

### Mode A · Personal Story Feature (Friends / Couples / Family / Anniversaries)
Ask 4 clean questions up front:
1. **Song & Audio**: Song title, artist, full track vs. 90–120s highlight cut, local audio/video file path.
2. **Protagonists & Pets (Photos Strongly Encouraged)**: Number of leads, nicknames, hair length/style/color, glasses frame shape (square/round/none), signature outfits & accessories (hairclip, necklace, crossbody bag). For pets, confirm exact breed and coat pattern — **never invent unrequested pets or background crowds**.
3. **Real Timeline & Quote Ownership (High-Rework Zone!)**:
   - Verify exact causal order (e.g., who confessed first? reply before meeting or vice versa?);
   - Confirm **who actually spoke** each quoted line before placing speech bubbles;
   - Agree on tasteful cute pixel metaphors for intimate/private moments if the video will be shared publicly;
   - Confirm closing tone (pure keepsake, birthday gift, or proposal — **never add unrequested "proposal" wording or filenames**).
4. **Real Landmarks & Easter Eggs**: Specific campus gates, city streets, app/forum screens, restaurants, KTV songs, concerts, or travel highlights.
- **Mandatory Phase 4 Gate**: Craft lead characters in `core/characters.js` (or `custom_sprites.js`), render an enlarged look-dev comparison PNG, and get user sign-off **before** coding all scenes.

### Mode B · Epic / Ensemble Tribute (Charity / Social Impact / Anthems)
- **Discovery Focus**: Core theme & emotional message, subtitle language (English / Chinese / bilingual), target duration (80–100s works best for high-energy pacing), and whether to research real news coverage or community vigils via `search_web`.
- **Visual Strategy**:
  - Represent diverse skin tones, ages, and hairstyles via `SKIN_TONES` and `CHARACTER_PRESETS`;
  - **Zero cartoon speech bubbles** — tell the story purely through visuals, candlelight, doves, sky lanterns, and linked hands;
  - High cut density (**38–46 shots in ~90s**): empathetic opening → cross-cultural solidarity → accelerando beat-cuts → full-screen IMAX climax.

### Mode C · Diorama / Visual Poem (Atmosphere / City / Campus Map)
- **Discovery Focus**: Core spatial motif (old town, campus, coastal road, home courtyard) and time-of-day arc (dawn → afternoon → rainy night → starlit dusk).
- **Viewpoint Rhythm**: Alternate side-view 6-plane landscapes, rainy-night depth alleys with planar puddle reflections, and lush Niwa 2.5D floating archipelago dioramas labeled only with minimal `drawDioramaPin` pills.

---

## 2. Real-Landmark Research Protocol (Zero Guessing)

Whenever a scene depicts a real place, app, celebrity, or pet breed, run `search_web` **before coding** and list **3 unmistakable visual identifiers** in the storyboard:

| Subject Type | 3 Required Visual Identifiers |
| --- | --- |
| **University Gates / City Landmarks** | Exact gate silhouette & sign color, iconic backdrop tower/building, plaza stonework |
| **Real Apps / Websites** | Brand primary color, top navigation layout, exact post title & card structure |
| **Distinctive Venues (Market / Salon / Study Hall / KTV / Dance Studio)** | Authentic perspective & signature props (hanging market price tags, study-desk lamps, barber pole + mirrors) — **never copy-paste the same room layout** |
| **Real Singers / Film Homages** | Signature hairstyle, stage outfit, lighting palette, or iconic choreography beats |
| **News / Community Tributes** | Verified names/ages/locations and authentic community vigil details handled with dignity |
