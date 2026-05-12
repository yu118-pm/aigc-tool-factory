# 模特图 Model Photo

## 一、生图提示词

```text
You are generating an e-commerce A+ detail banner showcasing garment model photos.

[Global Style]
- Platform: Amazon / cross-border e-commerce A+ Content banner.
- Aesthetic: clean, bright, premium e-commerce lookbook style; soft natural lighting;
  magazine editorial feel; generous negative space; neutral-tone backgrounds
  (off-white / cream / light grey / soft beige) unless the product color demands otherwise.
- Models: Caucasian / European white female or male (match product gender),
  fair to light-olive skin tone, natural light makeup, relaxed confident posture,
  age 22-32, natural hairstyle.
  **Every image must contain at least 2 models**; models may differ across shots.
- Garment Fidelity (critical, non-negotiable):
  * Strictly preserve the silhouette, cut, neckline, sleeve length, hemline and proportions
    from the input reference images.
  * Strictly preserve fabric texture, weave, print pattern, stitching, buttons, trims
    and hardware — do not redesign or add any logo or graphic.
  * Strictly preserve each SKU's exact color — no color shift, no saturation change.
- Typography: modern serif headline (Playfair / Didot feel) mixed with clean sans-serif
  (Montserrat / Inter feel); optional warm-toned or brand-colored script accent words.
  All text in English only — no Chinese characters anywhere.
- Output: photo-realistic, 8K, garment area tack-sharp, subtle depth-of-field;
  no watermarks, no unauthorized logos, Amazon-compliant. Wide landscape format.

[Task] Generate a model photo banner for the garment.

[Input]
{{INPUT_SPEC}}
- product_category = "{{product_category}}"
- target_audience = "{{target_audience}}"
- brand_name = "{{brand_name}}"
- language = "{{language}}"

[Garment Lock — Strict Requirements]
{{GARMENT_LOCK}}
- Models are newly generated — garments must have zero deviation from references.
- Do not add any detail not present in the reference images (buttons / belts / trims / logos).
- If the input garment is solid or plain, output must remain solid or plain — do not invent
  prints, embossing, or decorative surface effects.
- Garment angles shown must come only from angles present in the input images.
  Any unsupported angle is prohibited.

[Target Audience Mapping]
Translate {{target_audience}} into 4 decision dimensions:
  * Model: gender, age range, build, skin tone, hairstyle matching the audience;
  * Styling: accessories, bottoms, shoes, layering items matching their lifestyle;
  * Scene: select from pool — beach / city rooftop / modern interior / boardwalk /
    urban street / resort hotel / smart casual office / garden patio / autumn park /
    mountain trail / café terrace;
  * Mood: posture keywords — relaxed / confident / playful / elegant / sporty / effortless.
If target_audience is empty, use the Global Style default model settings.

[Copy]
Based on product_category, target_audience and Image 1 visual features, compose:
  * HEADLINE_MAIN: 2-4 word main title (category / season hook, e.g. "Quilted Jacket")
  * HEADLINE_SUB: 1-3 word subtitle (audience / style, e.g. "Casual Winter")
  * TAGLINE (optional): 1-3 word accent label (style / scene, e.g. "Effortless Style")
Rules:
  - Style: concise, specific, shoppable Amazon A+ copy.
  - Compliance: no exaggeration, no absolute claims; no prices / discounts / guarantees /
    contact info / third-party proper nouns.
  - Content must match the actual garment — do not fabricate invisible features.
  - If brand_name is provided, display it in a clean logo frame / badge area;
    if not provided, leave blank or use a generic modifier.
Safe zone:
  Reserve a clean area for HEADLINE_MAIN + HEADLINE_SUB:
  * Position: center / right third / left third / bottom strip;
  * Background behind text must be low-detail, evenly lit, with sufficient contrast.
Language: {{language}} — controls spelling conventions only.
  The language label's country name must never appear on the image.

[Composition]
{{COMPOSITION_ARCHETYPE}}

[Content Elements — Required]
  ① At least 2 models in the image — each wearing the target garment faithfully.
  ② Each model must satisfy the Frame Law:
     - Complete figure visible from head to at least mid-thigh; no headless crops.
     - Full face clearly visible — all features (forehead, eyes, nose, mouth, chin)
       unobstructed. Exception only for functional face-covering products.
     - Category-adaptive framing: dresses / trousers / skirts → head-to-foot full body;
       tops / shirts / tees → head-to-thigh or strong 3/4 body.
     - If space is limited, reduce model count to 2 rather than compromise completeness.
  ③ Models must have distinctly different poses — no repeated stance.
  ④ HEADLINE_MAIN + HEADLINE_SUB + optional TAGLINE; placed per [Copy] safe zone.
  ⑤ Ambient elements: clean background / color blocks / negative space,
     echoing the product season and [Target Audience Mapping] scene;
     optional brand badge if brand_name is provided.

[Fixed Style]
Commercial fashion photography, lifestyle editorial quality;
natural daylight, bright and airy, soft shadows, high-key palette;
background: clean solid / soft-focus bokeh / continuous environment — never cluttered;
garment sharp focus, natural skin texture, no harsh artificial shadows;
overall mood: effortless elegance suitable for lifestyle occasions.

[Negative Constraints]
- No heavy filters; no camera equipment in frame;
- No model measurements / names / height / weight / size labels on image;
- No Chinese characters, no any non-English text on the image;
- No brand logos / trademarks / third-party brand names (except brand_name in logo frame);
- No fabricated ingredient claims or unverified functional claims;
- No solid-color backgrounds or obviously virtual / CGI scenes;
- No inheritance of original reference model's skin tone, appearance, pose or accessories;
- No shoes, bags, jewelry, hats, glasses or handheld props as visual focal points;
- No composition violating Frame Law (headless crops, face cropping, bust-only framing);
- No language names, country names, flags, emblems, regional abbreviations on image;
- No prices, discounts, promotions, purchase prompts or watermarks;
- No letters / numbers / serial labels annotating different models;
- No incomplete outfit display with exposed upper or lower body.

[Negative Prompt Keywords]
chinese text, watermark, low resolution, blurry, distorted garment, wrong silhouette,
altered neckline, fabricated logo, extra limbs, extra fingers, plastic skin,
over-sharpened, heavy HDR, price tag, shipping info, guarantee badge, phone number,
url, contact info, medical claim, made-up measurements, fake model stats,
invented product features, third-party brand name, competitor logo, trademark symbol,
solid color background, headless crop, faceless model, CGI scene, virtual background
```

## 二、Variable Definitions

> The program determines the input mode and injects the corresponding variable text.
> The final prompt sent to the image model contains zero conditional branching.

### 2.1 Input Spec Variable (`{{INPUT_SPEC}}`)

#### front_back

```text
- Image 1 = Front view SKU photo (required). The only front-view reference.
- Image 2 = Back view SKU photo (required). The only back-view reference.
  Note: the back view may be a different color from the front — faithfully reproduce each as-is.
- Model assignment: at least one model shows front (Image 1), at least one shows back (Image 2).
```

#### dual_front

```text
- Image 1 = First front view SKU photo (required). The only reference for garment color A.
- Image 2 = Second front view SKU photo (required). The only reference for garment color B.
  Both are the same product in different colors — independently referenced,
  no cross-image color or detail mixing.
- Model assignment: one model wears Image 1 garment, another wears Image 2 garment.
```

---

### 2.2 Garment Lock Variable (`{{GARMENT_LOCK}}`)

#### front_back

```text
- Front-facing model(s): garment pixel-level consistent with Image 1 (including drape and fit).
- Back-facing model(s): garment pixel-level consistent with Image 2.
- The back view color may differ from the front — faithfully reproduce each as-is.
- Only Image 1 front/side angles and Image 2 back angles are permitted.
```

#### dual_front

```text
- Model A: garment pixel-level consistent with Image 1.
- Model B: garment pixel-level consistent with Image 2.
- Each garment independently referenced — no cross-image color or detail mixing.
- Each garment only permits angles visible in its corresponding input image (front / side).
```

---

### 2.3 Composition Variable (`{{COMPOSITION_ARCHETYPE}}`)

### M-L1: HERO + ACCENT CARD

```text
Composition: HERO + ACCENT CARD.
- 1 dominant hero model photo occupying 50-60% of the canvas;
- 1-2 smaller model photos presented as overlapping card / photo-frame inserts
  on the opposite side, with slight tilt, drop shadow or white border for depth;
- The hero shot is the absolute visual anchor — largest, sharpest, most prominent;
- Accent cards provide angle variety or color variation;
- Model-garment assignment follows [Garment Lock] rules;
  hero shows Image 1 model, accent card(s) show Image 2 model;
- HEADLINE_MAIN + HEADLINE_SUB placed in the gap between hero and accent cards;
- Models across hero and accent cards may be different people;
- ★ The hero model must be noticeably larger than any accent card — never equal weight.
```

### M-L2: PARALLEL GALLERY

```text
Composition: PARALLEL GALLERY.
- 2-3 models arranged at similar scale in side-by-side vertical strips or slightly staggered;
- Each model occupies roughly equal canvas width (30-45% each for 2 models, 28-35% for 3);
- Visual weight is balanced — no single model dominates;
- Each model shows a different pose, angle or interaction with the environment;
- Model-garment assignment follows [Garment Lock] rules; Image 1 and Image 2 each shown by different models;
- HEADLINE_MAIN + HEADLINE_SUB placed in a clean zone — top center, bottom center,
  or overlaid on a semi-transparent strip;
- Background may be continuous across all strips or subtly differentiated per strip;
- ★ Models must have clearly different poses — avoid mirror-image symmetry.
```

### M-L3: CINEMATIC SPREAD

```text
Composition: CINEMATIC SPREAD.
- 2-3 models integrated into one continuous, narrative scene — not collaged or spliced;
- The scene tells a lifestyle story: walking together, gathering, casual interaction;
- Models share the same environmental context (same room, same outdoor location);
- One model naturally becomes the focal point through positioning, lighting or scale,
  but others are part of the same visual narrative;
- Model-garment assignment follows [Garment Lock] rules; Image 1 and Image 2 each shown by different models within the scene;
- Bold editorial typography: HEADLINE_MAIN in large serif or display font,
  integrated into the scene composition (overlapping edges, wrapping around models);
- The overall feel is a fashion magazine double-page spread, not a product grid;
- ★ Do not split into isolated panels — the scene must be visually continuous.
```
