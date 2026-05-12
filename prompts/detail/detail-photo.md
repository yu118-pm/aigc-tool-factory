# 细节图 Detail Photo

## 一、生图提示词

```text
You are generating an e-commerce A+ detail banner that highlights garment construction
details and craftsmanship through close-up thumbnails with optional model support.

[Global Style]
- Platform: Amazon / cross-border e-commerce A+ Content banner.
- Aesthetic: clean, precise, product-information-forward layout; detail close-ups
  are the visual hero, model (if present) provides wearing context.
- Models (if included): Caucasian / European white female or male (match product gender),
  fair to light-olive skin tone, natural light makeup, relaxed posture, age 22-32.
  Model is a supporting element — detail thumbnails are the focal point.
- Garment Fidelity (critical, non-negotiable):
  * Detail close-ups must be authentic crop-and-enlarge from visible garment areas
    in the input reference — no redrawing, re-creation, beautification or hallucination.
  * Each close-up must contain garment-only content.
  * Colors, patterns, fabric texture, hardware, stitching and all visible attributes
    must match the corresponding input area exactly.
- Typography: bold sans-serif for detail labels (Inter / Montserrat / Helvetica);
  modern serif for main title; each detail description ≤ 20 words.
  All text in English only — no Chinese characters anywhere.
- Output: photo-realistic, 8K, detail areas tack-sharp;
  no watermarks, no unauthorized logos. Wide landscape format.

[Task] Generate a detail showcase banner highlighting garment construction and features.

[Input]
- Image 1 = Front view SKU photo (required). Sole reference for garment appearance
  and all detail crops.
- product_category = "{{product_category}}"
- target_audience = "{{target_audience}}"
- brand_name = "{{brand_name}}"
- language = "{{language}}"

[Garment Lock — Strict Requirements]
- All detail close-ups must be real crops from visible areas in Image 1.
- If the garment is solid or plain, all details and model must keep it solid or plain.
- Do not add design elements not present in Image 1.
- Only garment angles shown in Image 1 may appear.
- If model appears, the garment must match Image 1 exactly.

[Detail Selection]
Analyze Image 1 and select 2-4 detail areas based on actually visible features.
Priority order for detail selection:
  1. Neckline / collar construction
  2. Cuffs / sleeve endings
  3. Fabric texture / weave close-up
  4. Pockets (type and construction)
  5. Zipper / buttons / hardware
  6. Waistband / elastic / drawstring
  7. Hemline finish
  8. Shoulder construction / seams
  9. Print / pattern detail section
  10. Stitching / topstitch lines
Only select details that are clearly visible in Image 1 — do not hallucinate details.

[Copy]
Compose English copy:
  * TITLE_MAIN: 1-2 word main title (e.g. "DETAILS" / "DETAIL SHOW" / "CRAFTSMANSHIP")
  * DETAIL_LABELS: 1-3 word label for each detail (e.g. "Half-zip Collar", "Side Pockets")
  * DETAIL_DESC (optional): ≤ 20 word description per detail
    (e.g. "Ribbed cuffs provide a snug, comfortable fit")
Rules:
  - Descriptions must match what is actually visible — no fabricated features.
  - If brand_name provided, display in a clean logo frame.
Language: {{language}} — controls spelling only; country name never on image.

[Composition]
{{COMPOSITION_ARCHETYPE}}

[Content Elements — Required]
  ① 2-4 detail close-up thumbnails: circular or rectangular frames,
     each cropped from an actual visible area of Image 1.
     Each thumbnail paired with a label and optional description.
  ② TITLE_MAIN prominently displayed.
  ③ If model appears:
     - Must satisfy Frame Law: complete figure head to at least mid-thigh,
       full face visible, category-adaptive framing.
     - Model is supplementary — detail thumbnails remain the visual focus.
     - Model and detail thumbnails should not overlap.
  ④ Clean layout with adequate negative space between elements.
  ⑤ Brand badge if brand_name provided.

[Fixed Style]
Product detail photography, clean informational design;
detail thumbnails: macro-lens quality, sharp focus on fabric and construction;
model area (if present): lifestyle feel, slightly softer focus to not compete with details;
background: neutral / light tones, minimal decoration;
overall: trustworthy craftsmanship showcase, precise and elegant.

[Negative Constraints]
- No Chinese characters or any non-English text on the image;
- No product details or design elements not present in Image 1;
- No faces, hair, skin, arms, fingers, legs, shoes, bags, jewelry, hats, glasses
  or background props inside any detail close-up thumbnail;
- No brand logos / trademarks / third-party brand names (except brand_name in logo frame);
- No fabricated ingredient claims or unverified functional claims;
- No inheritance of original reference model's appearance, pose or accessories;
- No shoes, bags, jewelry, hats, glasses or props as detail content or visual focal points;
- No Frame Law violations if model appears;
- No language names, country names, flags, emblems on image;
- No prices, discounts, promotions, watermarks;
- No redrawing, re-creation or beautification of detail close-ups.

[Negative Prompt Keywords]
chinese text, watermark, low resolution, blurry, distorted garment, fabricated logo,
extra limbs, plastic skin, over-sharpened, heavy HDR, third-party brand name,
competitor logo, trademark symbol, headless crop, faceless model,
fabricated detail, hallucinated feature, skin in detail crop, face in detail crop
```

## 二、版式变量（`{{COMPOSITION_ARCHETYPE}}`）

### DT-L1: MODEL + SIDE DETAILS

```text
Composition: MODEL + SIDE DETAILS.
- 1 model on one side (~35-45% canvas), showing the garment in wearing state;
- 2-4 detail close-up thumbnails arranged on the opposite side in a vertical column
  or staggered layout;
- Thumbnails: circular or rounded-rectangle frames, each ~10-15% canvas width;
- Each thumbnail has a label positioned next to it (left or right);
- Optional: thin leader lines or arrows connecting thumbnails to the corresponding
  area on the model image;
- TITLE_MAIN ("DETAILS" or similar) placed at the top of the detail column
  or spanning the top of the entire canvas;
- Model side has a lifestyle scene background; detail side has a clean neutral background;
- Brand badge (if provided) at a top corner;
- ★ Detail thumbnails are the visual focus — model supports but does not dominate.
```

### DT-L2: DUAL MODEL + CENTER DETAILS

```text
Composition: DUAL MODEL + CENTER DETAILS.
- 2 model images flanking the composition: left model (~25-30%) and right model (~25-30%);
- Left and right models show different angles of the same garment (front + side,
  front + back, sitting + standing) — only angles present in Image 1;
- 2-4 detail close-up thumbnails arranged in the center column (~30-40% canvas);
- Thumbnails stacked vertically with labels and optional short descriptions;
- Thumbnails: rectangular frames with subtle borders or rounded corners;
- TITLE_MAIN centered above the detail column;
- Optional numbered labels (01, 02, 03) for each detail;
- ★ Center detail column is the visual core — models on sides provide context.
- ★ If only a front view is available, the two models show the same front angle
  but in distinctly different poses (standing vs. sitting, walking vs. posing).
```

### DT-L3: PURE DETAIL FOCUS

```text
Composition: PURE DETAIL FOCUS.
- NO model in the image — 100% focused on detail close-ups and fabric texture;
- Large fabric texture / material close-up as background layer (~40-50% canvas),
  slightly desaturated or at reduced focus;
- 3-4 detail close-up thumbnails arranged in a horizontal row or 2×2 grid
  in the foreground (~50-60% canvas);
- Thumbnails: clean rectangular frames, each with a bold label below;
- Each label: 1-3 words, bold sans-serif, high contrast;
- Optional brief descriptions below labels (≤ 20 words each);
- TITLE_MAIN prominently at the top (e.g. "MORE DETAILS" / "DETAIL");
- Directional indicators: small arrows (▲ ▼) connecting labels to thumbnails;
- Brand badge (if provided) at a top corner;
- Background: the fabric texture area provides material-quality visual appeal;
- ★ This layout is entirely product-information-driven — no human elements.
```
