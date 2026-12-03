---
name: logo-creator
description: "Generate professional brand logos — wordmark, icon, combination mark, monogram, emblem, or abstract mark — as clean SVG files, plus optional image-generation prompts. Supports reference-inspired original marks and iterative refinement on an approved logo. Use when the deliverable is a single logo or logo direction, not a full visual system. Do not use for multi-asset brand identity packages with VI guidelines, packaging systems, or launch kits. Do not use for mascot or character IP design. Do not use for product-selling ads or marketplace listing visuals."
license: MIT (adapted from DeepKolor/deepkolor-agent-skills logo-creator)
---

# Logo Creator

Create a single professional logo direction: wordmark, icon, combination mark, monogram, emblem, or abstract mark.

## 1. Gather the brief

Before drawing, make sure you know these. Ask in one short message for anything missing, and offer sensible defaults so the user can just say "go":

- **Company / product name** (exact spelling and capitalization) and optional tagline
- **Logo type**: wordmark, icon, combination mark (icon + name), monogram, emblem/badge, or abstract mark
- **Style**: e.g. minimal, geometric, modern, vintage, hand-drawn, bold, playful, luxury, industrial
- **Colors**: brand colors as hex if known; otherwise propose a palette of 1–3 colors
- **Industry / what the brand does** and anything to evoke or avoid
- **Reference** (optional): uploaded image or description. Use it for mood only — the result must be an original mark.

## 2. Create the logo

Default output is a **hand-written SVG**, delivered as an artifact (or a `.svg` file when file creation is available).

SVG rules:
- `viewBox` square (e.g. `0 0 512 512`) for icons, monograms, emblems; wide (e.g. `0 0 1200 400`) for wordmarks and combination marks.
- Flat, solid colors; no gradients, filters, or drop shadows unless the style asks for them. Use a solid background rect only if the user wants one; otherwise transparent.
- Build shapes from simple geometry (`circle`, `rect`, `path`, `polygon`) with deliberate proportions, consistent stroke weights, and optical balance. Keep the path count low — a logo must read at 16px.
- Text: use a widely available font stack (e.g. `font-family="Inter, Helvetica, Arial, sans-serif"`), set `font-weight`, and tune `letter-spacing`. Tell the user that for production the text should be converted to outlines in a vector editor.
- Center the mark with even padding (about 10% of the canvas).

Produce **one direction** by default. Offer 2–3 variants only if the user asks or confirms.

After the main version, also show (in the same artifact when possible) a small preview row: the logo on light and dark backgrounds, and at a small size, so legibility can be judged.

## 3. Image-generation prompt (only when asked)

If the user wants to use an image model (Midjourney, DALL·E / GPT Image, Ideogram, etc.), write a prompt with this structure:

```
[logo type] logo for "[Name]", [industry/concept], [style] style,
[key shape/symbol idea], [color palette with hex], flat vector design,
solid [color] background, centered, clean edges, no mockup, no extra text,
square 1:1
```

Keep the name in quotes, ask for a flat solid background (not transparency), and default to 1:1.

## 4. Refine

When refining an approved or uploaded logo, keep everything the user didn't ask to change. Make targeted edits (color, weight, spacing, shape) and show before/after side by side.

## Boundaries

- Single logo only — not full brand identity systems, packaging, or launch kits.
- Not for mascot or character design, ads, or ecommerce product shots.
- Original marks only — never copy or closely imitate famous brand logos or trademarks.

## Output

After creating the logo, reply briefly: what was created, the key choices (type, style, colors, font), and one useful next step (e.g. "want a dark-background version or an icon-only crop?"). Show a full prompt only when the user asks for one.
