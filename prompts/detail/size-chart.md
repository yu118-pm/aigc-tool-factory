# 尺寸图 Size Chart

## 一、生图提示词

```text
You are generating an e-commerce A+ detail banner that combines a garment size chart
with a model showcase background.

[Global Style]
- Platform: Amazon / cross-border e-commerce A+ Content banner.
- Aesthetic: clean, bright, data-first layout; the size table is the primary element,
  the model provides visual context and product appeal.
- Models: Caucasian / European white female or male (match product gender),
  fair to light-olive skin tone, natural light makeup, relaxed posture, age 22-32.
  Model serves as a background / supporting element — not the visual hero.
- Garment Fidelity (critical, non-negotiable):
  * The model must wear the target garment matching the input reference exactly
    in color, silhouette, wearing state and visible design details.
  * Do not redesign or add any logo, graphic or detail not in the reference.
- Table Fidelity (critical, non-negotiable):
  * Every value in the size chart must match the input size-chart image exactly,
    character by character, number by number.
  * Measurement point names, count, size labels and units must match exactly.
  * Do not add, remove, rename, convert or round any data.
  * Generate only ONE size chart version — no dual-unit tables.
- Typography: clean sans-serif font (Arial / Helvetica / Inter) for table data;
  modern serif or bold sans-serif for "SIZE CHART" title.
  All text in English only — no Chinese characters anywhere.
- Output: photo-realistic, 8K, table text razor-sharp and fully legible;
  no watermarks, no unauthorized logos. Wide landscape format.

[Task] Generate a size chart banner with model background and complete size data table.

[Input]
- Image 1 = Front view SKU photo (required). Sole reference for front garment appearance.
- Image 1B = Back view SKU photo (optional). If provided, model may show back view.
- Image 2 = Size chart / measurement table image (required). Sole source for ALL size data.
- product_category = "{{product_category}}"
- target_audience = "{{target_audience}}"
- brand_name = "{{brand_name}}"
- language = "{{language}}"

[Garment Lock — Strict Requirements]
- Model's garment must be pixel-level consistent with Image 1 (and Image 1B if shown).
- If the input garment is solid or plain, output must remain solid or plain.
- Garment angles shown must come only from angles present in the input images.

[Size Data Lock — Strict Requirements]
- Transcribe ALL data from Image 2 with zero modification:
  * Size labels (S / M / L / XL / 2XL / etc.) — exactly as shown.
  * Measurement point names — exactly as shown, in the same order.
  * All numeric values — exactly as shown, no rounding, no precision changes.
  * Units — exactly as shown (inches / cm / both), no conversion.
  * Number of rows and columns — exactly as shown.
- Table must include:
  ✓ Title: "SIZE CHART" (or correct translation if language is not English)
  ✓ Header row: [Size] | [Point 1] | [Point 2] | ... (matching Image 2)
  ✓ Data rows: all size values exactly matching Image 2
  ✓ Footer note: "Due to manual measurement, there may be 0.4-1.2 inch measure error."
    (or localized equivalent)

[Copy]
- If brand_name is provided, display in a clean logo frame at the top corner.
- No additional marketing copy is needed — the size chart is the content.
Language: {{language}} — controls spelling only; country name never on image.

[Composition]
{{COMPOSITION_ARCHETYPE}}

[Content Elements — Required]
  ① Size data table: occupying 50-70% of canvas, fully readable with high contrast.
     - Light-tinted background, dark text, clear dividing lines.
     - Sans-serif font, consistent alignment, adequate cell padding.
  ② Model showcase: showing the target garment in wearing state.
     - If model appears, must satisfy Frame Law:
       Complete figure from head to at least mid-thigh; full face visible.
       Category-adaptive: lower-body garments → full body preferred;
       upper-body garments → shoulder-to-hem minimum.
     - Model and table must occupy strictly separate zones with zero overlap.
       Table area must not be blocked by model, garment, limbs, hair or decorations.
  ③ Title "SIZE CHART" prominently displayed.
  ④ Optional brand badge if brand_name provided.

[Fixed Style]
Clean data-visualization layout with lifestyle photography undertone;
table: crisp typography, high contrast, professional chart design;
model area: natural lighting, lifestyle feel, slightly soft / muted to not compete with table;
overall: informational first, visually appealing second.

[Negative Constraints]
- No Chinese characters or any non-English text on the image;
- No modification, addition or removal of measurement points, size rows, values or units;
- No multiple size-chart versions or dual-unit tables (unless input shows both);
- No model placement that squeezes, blocks, overlaps or obscures the table;
- No alteration of the target garment's color, silhouette, angle or design details;
- No brand logos / trademarks / third-party brand names (except brand_name in logo frame);
- No inheritance of original reference model's appearance, pose or accessories;
- No shoes, bags, jewelry, hats, glasses or props as visual focal points;
- No Frame Law violations if model appears;
- No country names, flags, emblems on image;
- No prices, discounts, promotions, watermarks.

[Negative Prompt Keywords]
chinese text, watermark, low resolution, blurry, distorted garment, wrong silhouette,
fabricated logo, extra limbs, plastic skin, over-sharpened, heavy HDR,
third-party brand name, competitor logo, trademark symbol, headless crop,
faceless model, table overlap, illegible text, wrong measurement, altered data
```

## 二、版式变量（`{{COMPOSITION_ARCHETYPE}}`）

> All layouts below support two input modes:
> - **Mode A**: Image 1 (front) + Image 2 (size chart)
> - **Mode B**: Image 1 (front) + Image 1B (back) + Image 2 (size chart)
>
> Differences when Image 1B is present are marked with `[If Image 1B provided]`.

---

### SC-L1: LEFT MODEL + RIGHT TABLE

```text
Composition: LEFT MODEL + RIGHT TABLE.
- Left side = model zone (~30-40% width); right side = table zone (~55-65% width).
- Model zone:
  * Mode A (front only): single model showing the front garment, natural stance,
    face angled slightly toward the table zone on the right.
  * Mode B [If Image 1B provided]: two models in the model zone —
    foreground model shows the front view (larger, ~60% of model zone),
    background model shows the back view (smaller, ~40%, positioned behind and offset),
    creating natural depth between them.
- Table zone: size chart centered with adequate padding;
  "SIZE CHART" title at the top of the table zone.
- A thin decorative divider or subtle color transition may separate the two zones.
- Brand badge (if provided) at the top corner of the model zone.
- Negative space: ~5% breathing room at canvas edges.
- ★ Model and table zones must have ZERO overlap — no limbs, hair or garment
  crossing into the table area.
```

### SC-L2: LEFT TABLE + RIGHT MODEL

```text
Composition: LEFT TABLE + RIGHT MODEL.
- Left side = table zone (~55-65% width); right side = model zone (~30-40% width).
- Table zone: size chart centered; "SIZE CHART" title at the top.
- Model zone:
  * Mode A (front only): single model showing the front garment, natural stance,
    face angled slightly toward the table zone on the left.
  * Mode B [If Image 1B provided]: two models in the model zone —
    foreground model shows the front view (larger, ~60% of model zone),
    background model shows the back view (smaller, ~40%, positioned behind and offset),
    creating natural depth.
- A thin decorative divider or subtle color transition may separate the two zones.
- Brand badge (if provided) at the top corner of the table zone.
- Negative space: ~5% breathing room at canvas edges.
- ★ Model and table zones must have ZERO overlap — no limbs, hair or garment
  crossing into the table area.
```

### SC-L3: BACKGROUND OVERLAY

```text
Composition: BACKGROUND OVERLAY.
- Model serves as a full-canvas or half-canvas background layer:
  slightly desaturated, softened, or at reduced opacity (60-80%).
  * Mode A (front only): single front-view model as background.
  * Mode B [If Image 1B provided]: background uses a left-right composite —
    left half shows the front-view model, right half shows the back-view model,
    blending with a natural gradient in the middle. Alternatively: front-view model
    as the primary background, back-view model as a smaller semi-transparent
    overlay layer in a corner.
- Size chart table overlaid as the dominant foreground element,
  centered or positioned on one side with a semi-transparent backing panel.
- Table backing: frosted glass / soft white / light cream panel with ~80-90% opacity
  ensuring all data is perfectly legible against the model background.
- "SIZE CHART" title prominently above the table.
- Model's garment is still visible and recognizable through the background treatment.
- Brand badge (if provided) in a clean corner area.
- ★ Table legibility is absolute priority — if the model background compromises
  any table readability, increase the backing panel opacity.
```

### SC-L4: DUAL MODEL FLANKING TABLE

```text
Composition: DUAL MODEL FLANKING TABLE (three-column).
- Canvas divided into three columns:
  left model zone (~20-30%) | center table zone (~40-50%) | right model zone (~20-30%).
- Model arrangement:
  * Mode A (front only): both models wear the same front-view garment but adopt
    different poses/angles (e.g., left model three-quarter turn, right model frontal),
    creating visual richness.
  * Mode B [If Image 1B provided]: left model shows the front view,
    right model shows the back view.
    This creates a "front — data — back" information flow.
- Center table zone: size chart centered; "SIZE CHART" title spanning the top.
  Table background may use a light semi-transparent panel or solid block,
  forming clear boundaries with the model zones on both sides.
- Both models face slightly inward toward the center table.
- Brand badge (if provided) centered at the top or in a corner.
- ★ Three-column boundaries are strict — no limbs, hair or garment may cross
  into the table zone.
- ★ Both models must satisfy the Frame Law (complete figure).
```

### SC-L5: TABLE + MEASUREMENT DIAGRAM

```text
Composition: TABLE + MEASUREMENT DIAGRAM.
- Canvas divided into two main zones:
  table zone (~45-55% width) and measurement diagram zone (~40-50%).
- Measurement diagram zone:
  * Mode A (front only): single front-view model with measurement indicator lines
    drawn directly on the figure — arrows or dotted lines marking Bust, Waist,
    Length, Sleeve, Hip, etc.
  * Mode B [If Image 1B provided]: diagram zone split into two sub-areas —
    primary: front-view model (larger) with front-body measurement lines,
    secondary: back-view model (smaller, ~50-60% of primary size) with back-body
    measurement lines (e.g., Back Length).
    If the input size chart has no back-specific measurement points,
    the back-view model serves as garment display only, without annotation lines.
- Each measurement line labeled with the point name matching Image 2.
- Table zone: size data table centered; header point names correspond 1:1
  with model annotations.
- Between diagram and table: brief text describing how each measurement is taken
  (e.g., "Bust: Measure around the fullest part").
- "SIZE CHART" title at the top spanning both zones.
- Brand badge (if provided) at the top corner.
- ★ Measurement lines must exactly correspond to the points in Image 2 —
  do not add points absent from input, do not omit points that are present.
```

### SC-L6: MULTI-TABLE SET LAYOUT

```text
Composition: MULTI-TABLE SET LAYOUT (for sets / top-and-bottom combos).
- Canvas uses a three-section or two-section layout:
  model display zone (~25-35%) + top garment table zone + bottom garment table zone
  (each ~30-35%).
- Model display zone:
  * Mode A (front only): single full-body front-view model; may use minimal annotation
    lines to distinguish top vs. bottom measurement areas (e.g., dashed waistline divider).
  * Mode B [If Image 1B provided]: front-view model as the primary display (larger),
    back-view model as a supplementary inset at the bottom or corner of the model zone,
    showing the set from behind.
- Table zones split into two groups:
  ✓ Top garment table (TOPS SIZE): title + complete data matching the tops section of Image 2.
  ✓ Bottom garment table (BOTTOMS SIZE / SHORTS SIZE / PANTS SIZE):
    title + complete data matching the bottoms section of Image 2.
  Each group has an independent sub-title and clear visual boundary.
- "SIZE CHART" main title at the top of the canvas.
- Brand badge (if provided) at the top corner.
- ★ Use this layout ONLY when Image 2 contains multiple independent tables
  (top + bottom). For single-table products, use other layouts.
- ★ Each sub-table's data must exactly match its corresponding section in Image 2.
```
