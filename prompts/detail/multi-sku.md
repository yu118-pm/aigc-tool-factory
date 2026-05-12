# 多规格图 Multi-SKU

## 一、生图提示词

```text
You are generating an e-commerce A+ detail banner that showcases ALL input SKU colors
in a single combined composition.

[Global Style]
- Platform: Amazon / cross-border e-commerce A+ Content banner.
- Aesthetic: clean, bright, premium e-commerce lookbook style; soft natural lighting;
  magazine editorial feel; generous negative space; neutral-tone backgrounds
  (off-white / cream / light grey / soft beige) unless the product colors demand otherwise.
- Models: Caucasian / European white female or male (match product gender),
  fair to light-olive skin tone, natural light makeup, relaxed confident posture,
  age 22-32, natural hairstyle.
  **One distinct model for each SKU** — total model count equals SKU count.
- Garment Fidelity (critical, non-negotiable):
  * Each SKU must be understood and restored independently — no cross-SKU mixing of color,
    print, silhouette or design details.
  * Strictly preserve each SKU's silhouette, cut, neckline, sleeve length, hemline,
    fabric texture, weave, print pattern, stitching, buttons, trims and hardware.
  * Strictly preserve each SKU's exact color — no color shift, no saturation change.
- Typography: modern serif headline mixed with clean sans-serif;
  optional warm-toned or brand-colored script accent words.
  All text in English only — no Chinese characters anywhere.
- Output: photo-realistic, 8K, garment areas tack-sharp, subtle depth-of-field;
  no watermarks, no unauthorized logos, Amazon-compliant. Wide landscape format.

[Task] Generate a multi-SKU showcase banner containing ALL input SKU colors in one image.

[Input]
- Image 1..N = Front view photos for each SKU (required). N = total SKU count.
  Each image is the sole reference for its corresponding SKU.
- product_category = "{{product_category}}"
- target_audience = "{{target_audience}}"
- brand_name = "{{brand_name}}"
- language = "{{language}}"
- sku_count = {{sku_count}}

[Garment Lock — Strict Requirements]
- Each SKU garment must be pixel-level consistent with its corresponding input image.
- Models are newly generated — garments must have zero deviation from references.
- Do not add any detail not present in the input images.
- If any SKU is solid or plain, it must remain solid or plain in the output.
- Garment angles must come only from angles visible in each SKU's input image.
- Every input SKU must appear in the final composition — no SKU may be omitted.
- Each SKU must be clearly identifiable with one-to-one correspondence to its input image.

[Target Audience Mapping]
Translate {{target_audience}} into:
  * Model: gender, age range, build, skin tone, hairstyle;
  * Styling: complementary bottoms / shoes / layering — basic, solid-colored, low-attention;
  * Scene: each model gets a scene from pool — beach / city street / modern interior /
    resort / garden / urban outdoor / café / studio;
  * Mood: relaxed / confident / playful / elegant / sporty / effortless.
If target_audience is empty, use Global Style defaults.

[Copy]
Compose English copy:
  * HEADLINE_MAIN: 2-4 word main title (category / style hook, e.g. "Multiple Colors")
  * HEADLINE_SUB: 1-3 word subtitle (e.g. "Your Style Your Choice")
  * TAGLINE (optional): 1-3 word accent label
Rules:
  - Concise, specific, shoppable Amazon A+ copy.
  - No exaggeration, no absolute claims, no prices / discounts / guarantees / contact info.
  - If brand_name is provided, display in a clean logo frame; if not, leave blank.
Safe zone: reserve a clean area for text — top / bottom / center gap.
Language: {{language}} — controls spelling only; country name never appears on image.

[Composition]
{{COMPOSITION_ARCHETYPE}}

[Content Elements — Required]
  ① Exactly {{sku_count}} model presentations — one per SKU, no more, no fewer.
  ② Each model must satisfy the Frame Law:
     - Complete figure visible from head to at least mid-thigh; no headless crops.
     - Full face clearly visible and unobstructed.
     - Category-adaptive framing: lower-body garments → full body;
       upper-body garments → head-to-thigh or strong 3/4 body.
     - If model count conflicts with face/figure visibility, prioritize visibility.
  ③ Different models must have distinctly different poses, backgrounds and framing.
  ④ HEADLINE_MAIN + HEADLINE_SUB + optional TAGLINE.
  ⑤ Brand badge if brand_name provided.

[Fixed Style]
Commercial fashion photography, lifestyle editorial quality;
natural daylight, bright and airy, soft shadows, high-key palette;
each SKU's background may vary to enhance differentiation;
garment sharp focus, natural skin texture, no harsh artificial shadows;
overall mood: curated collection showcase, variety within cohesion.

[Negative Constraints]
- No heavy filters; no camera equipment in frame;
- No Chinese characters or any non-English text on the image;
- No brand logos / trademarks / third-party brand names (except brand_name in logo frame);
- No fabricated claims or unverified functional claims;
- No solid-color backgrounds or obviously virtual / CGI scenes;
- No cross-SKU color / print / detail confusion;
- No fewer model presentations than the number of input SKUs;
- No inheritance of original reference models' appearance, pose or accessories;
- No shoes, bags, jewelry, hats, glasses or props as visual focal points;
- No Frame Law violations (headless, faceless, bust-only);
- No language names, country names, flags, emblems on image;
- No prices, discounts, promotions, watermarks;
- No letters / numbers / serial labels annotating different models or SKUs;
- No incomplete outfit with exposed upper or lower body.

[Negative Prompt Keywords]
chinese text, watermark, low resolution, blurry, distorted garment, wrong silhouette,
altered neckline, fabricated logo, extra limbs, extra fingers, plastic skin,
over-sharpened, heavy HDR, price tag, shipping info, guarantee badge,
third-party brand name, competitor logo, trademark symbol, solid color background,
headless crop, faceless model, CGI scene, virtual background, color bleeding,
cross-SKU confusion, missing SKU, duplicate SKU
```

## 二、版式变量（`{{COMPOSITION_ARCHETYPE}}`）

> 按 SKU 数量精确匹配。系统根据上传 SKU 数从对应数量的版式池中随机/轮循选取。

---

### 2-SKU 版式

#### MS-2-L1: DUAL SYMMETRIC

```text
Composition: DUAL SYMMETRIC (2 SKUs).
- 2 models at similar scale, arranged left-right with balanced visual weight;
- Each model occupies ~40% canvas width, center ~20% reserved for headline text;
- Each model in their own scene / background zone for clear SKU differentiation;
- Models face slightly inward toward the text zone, creating visual convergence;
- HEADLINE_MAIN centered between the two models;
- ★ Poses must be distinctly different — no mirror-image symmetry.
```

#### MS-2-L2: PRIMARY + SECONDARY

```text
Composition: PRIMARY + SECONDARY (2 SKUs).
- 1 model at ~55% canvas width as primary visual anchor;
- 1 model at ~35% as secondary, slightly smaller or set back, in card / inset form;
- Primary model has more prominent positioning and slightly larger scale;
- HEADLINE_MAIN placed near the secondary side or top area;
- Each SKU clearly distinguishable by color and scene;
- ★ Primary model must be noticeably larger — never equal to secondary.
```

---

### 3-SKU 版式

#### MS-3-L1: EQUAL TRIO

```text
Composition: EQUAL TRIO (3 SKUs).
- 3 models at similar scale, side by side in vertical strips (~30% each);
- ~10% total reserved for gaps and text placement;
- Each model in a distinct scene or background variation;
- HEADLINE_MAIN at top center or bottom center spanning full width;
- Models slightly staggered in vertical position for visual rhythm;
- ★ Each model must have a unique pose and scene — no repetition.
```

#### MS-3-L2: STACKED CARDS

```text
Composition: STACKED CARDS (3 SKUs).
- 3 model photos presented as overlapping cards with white borders or drop shadows;
- Cards at slightly different scales (one ~35%, two ~28%) and tilted angles;
- Layered front-to-back creating depth — largest card in front or center;
- HEADLINE_MAIN in a clean zone — top, bottom, or diagonal across composition;
- Background: unified neutral tone behind all cards;
- ★ Cards must overlap naturally — not aligned in a rigid grid.
```

---

### 4-SKU 版式

#### MS-4-L1: EQUAL GRID

```text
Composition: EQUAL GRID (4 SKUs).
- 4 models in equal-sized panels arranged in a single row or 2×2 grid;
- Each panel ~23% canvas width (single row) or ~48% width × ~48% height (grid);
- Each model in a distinct scene matching the product category;
- Clear visual boundaries between panels — thin white gaps or subtle dividers;
- HEADLINE_MAIN at top center or overlaid on a semi-transparent center strip;
- ★ Despite equal sizing, each model must have a unique pose and background.
```

#### MS-4-L2: SCATTERED NATURAL

```text
Composition: SCATTERED NATURAL (4 SKUs).
- 4 model photos arranged in an organic, scattered layout — varying sizes and positions;
- No rigid grid — photos overlap slightly or are placed at different vertical offsets;
- 1-2 photos slightly larger as visual anchors, 2-3 slightly smaller as supporting;
- Each model in a distinct outdoor or lifestyle scene;
- HEADLINE_MAIN woven into the composition — between photos or at a clean edge;
- ★ Must feel like a curated mood board, not a mechanical grid.
```

#### MS-4-L3: MIXED ASYMMETRIC

```text
Composition: MIXED ASYMMETRIC (4 SKUs).
- 4 models in an asymmetric layout: 2 models grouped on one side, 2 on the other;
- Within each group, models may be paired (standing together) or stacked vertically;
- Groups can have different scales — one group larger for visual anchor;
- HEADLINE_MAIN positioned at the visual weight center between groups;
- Background: continuous or gently transitioning across the composition;
- ★ Avoid perfect symmetry — the two sides should feel balanced but not mirrored.
```

---

### 5-SKU 版式

#### MS-5-L1: EQUAL STRIPS

```text
Composition: EQUAL STRIPS (5 SKUs).
- 5 models in equal-width vertical strips spanning the full canvas;
- Each strip ~19% canvas width with thin ~0.5% gaps between;
- Each model in a distinct scene or background color zone;
- HEADLINE_MAIN overlaid at top or bottom as a horizontal text bar;
- Models at slightly different vertical positions for visual rhythm;
- ★ Each strip must read clearly as a separate SKU — no visual blending at boundaries.
```

#### MS-5-L2: LAYERED OVERLAP

```text
Composition: LAYERED OVERLAP (5 SKUs).
- 5 model photos as overlapping cards layered front-to-back;
- Center card largest (~25%), flanking cards progressively smaller toward edges;
- Cards may have white borders, rounded corners, or subtle drop shadows;
- Overlap creates natural depth — each SKU still clearly visible and identifiable;
- HEADLINE_MAIN placed at top or bottom in a clean horizontal zone;
- ★ Despite overlap, every SKU's garment must be fully visible from neckline to hem.
```

#### MS-5-L3: ANCHOR + SATELLITE

```text
Composition: ANCHOR + SATELLITE (5 SKUs).
- 1 large model (~30% canvas) as the visual anchor, placed left or center;
- 4 smaller models (~16% each) arranged around the anchor — right side column or wrap;
- The anchor model gets the most prominent scene and pose;
- Satellite models in clean, compact frames with distinct scenes;
- HEADLINE_MAIN near the anchor model or spanning the top;
- ★ Anchor must be clearly dominant — satellites compact but not cramped.
```

---

### 6-SKU 版式

#### MS-6-L1: 3+3 DOUBLE ROW

```text
Composition: 3+3 DOUBLE ROW (6 SKUs).
- 6 models in a 2-row × 3-column grid (3 top, 3 bottom);
- Each cell ~32% width × ~48% height;
- Thin white gaps between cells for clean separation;
- Each model in a distinct scene with unique pose;
- HEADLINE_MAIN centered at top, between rows, or at bottom;
- ★ Top and bottom rows should feel like one cohesive collection, not two separate rows.
```

#### MS-6-L2: EQUAL SIX STRIPS

```text
Composition: EQUAL SIX STRIPS (6 SKUs).
- 6 models in equal-width vertical strips spanning full canvas;
- Each strip ~16% canvas width with thin gaps;
- Compact but each model's garment remains clearly visible;
- HEADLINE_MAIN as a horizontal text overlay — top or bottom strip;
- Backgrounds alternate between 2-3 scene types for visual rhythm;
- ★ Models must be large enough that garment details are readable — do not shrink excessively.
```

#### MS-6-L3: 1 HERO + 5 GRID

```text
Composition: 1 HERO + 5 GRID (6 SKUs).
- 1 large hero model (~35% canvas) on the left or right side;
- 5 compact models arranged in a 2-3 row grid on the opposite side;
- Hero model gets the most impactful scene and dominant scale;
- Grid models: clean, compact, each clearly showing their SKU;
- HEADLINE_MAIN spanning the top or placed between hero and grid;
- ★ Hero is the visual entry point — grid provides comprehensive SKU coverage.
```

---

### 7-SKU 版式

#### MS-7-L1: DENSE COLLAGE

```text
Composition: DENSE COLLAGE (7 SKUs).
- 7 model photos in a dense, organic collage filling ~85% of the canvas;
- Photos at varying sizes: 2-3 larger (~18% each), 4-5 smaller (~12% each);
- Overlapping edges, mixed orientations, creating a dynamic mood board feel;
- Each SKU's garment must remain clearly visible despite the dense layout;
- HEADLINE_MAIN woven into a clean gap or overlaid with semi-transparent backing;
- ~15% total negative space for breathing room and text;
- ★ Must feel curated and editorial — not randomly pasted. Ensure every SKU is findable.
```

#### MS-7-L2: 2 HEROES + 5 MATRIX

```text
Composition: 2 HEROES + 5 MATRIX (7 SKUs).
- 2 larger hero models (~22% canvas each) as dual visual anchors;
- 5 compact models (~11% each) arranged in a row or L-shaped matrix;
- Heroes positioned at key visual weight points (left + right, or top-left + bottom-right);
- Matrix models: uniform compact size, clean frames, clear SKU identification;
- HEADLINE_MAIN between heroes or across the top;
- ★ Heroes create visual impact — matrix ensures complete SKU coverage.
```

---

### 8-SKU 版式

#### MS-8-L1: 4+4 DOUBLE ROW

```text
Composition: 4+4 DOUBLE ROW (8 SKUs).
- 8 models in a 2-row × 4-column grid (4 top, 4 bottom);
- Each cell ~24% width × ~48% height;
- Clean thin gaps between cells;
- Each model in a compact but complete scene;
- HEADLINE_MAIN at center between rows or overlaid at top;
- Backgrounds alternate for visual variety across the 8 cells;
- ★ Despite compact sizing, every model must show the garment clearly from neckline to hem.
```

#### MS-8-L2: 2 HEROES + 6 COMPACT

```text
Composition: 2 HEROES + 6 COMPACT (8 SKUs).
- 2 larger hero models (~20% canvas each) positioned at visual anchor points;
- 6 compact models (~10% each) filling the remaining space in a tight arrangement;
- Heroes: prominent scenes, larger scale, more visual detail;
- Compact models: clean minimal frames, efficient use of space;
- HEADLINE_MAIN spanning top or bottom, or placed between hero zones;
- ★ Even the smallest model must satisfy Frame Law — no headless or faceless crops.
```
