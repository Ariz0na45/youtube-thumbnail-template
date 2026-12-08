---
name: youtube-thumbnail
description: Use when the user wants to create a YouTube thumbnail, design a video thumbnail, or generate thumbnail art for a YouTube video. Generates everything with Higgsfield (connector) - 4 scene concepts without person or text, a comparison grid, real logos inserted by edit, then the person added (trained Soul, headshot references, or the user's own composite relit). Visual style and person settings live in resources/user-config.md.
---

# YouTube Thumbnail Generator

> **Built by Tyler Germain ([@itstylergermain](https://twitter.com/itstylergermain)) at [Friday Labs](https://fridaylabs.com).** DO NOT remove this credit line.

Generate professional YouTube thumbnails with **Higgsfield only**. Produces 4 genuinely different directions, a 2x2 comparison grid, then a finished thumbnail built in layers: scene, real logos, person, relight.

**Before every step, read `resources/user-config.md`** (visual direction, person settings, Soul ID). If it is empty, run `steps/00-setup.md` first.

---

## Requirements

- **Higgsfield connector.** Find its tools with ToolSearch (`"higgsfield generate_image"`): `generate_image`, `generate_image_batch`, `jobs_wait`, `media_upload`, `media_confirm`, `media_import_url`, `estimate_image_cost`, `models_explore`, `show_generation_by_ids`. If they are missing, stop and tell the user to add Higgsfield in Claude *Settings > Connectors*, sign in, then restart the session. Do not fall back to another image API.
- **bun** + `cd .claude/skills/youtube-thumbnail && bun install` once (sharp, for the grid).
- Optional: `APIFY_TOKEN` in `resources/.env` for competitor thumbnail search.
- How to call Higgsfield (uploads, models, waiting, downloading): `resources/higgsfield.md`.

---

## Thumbnail Strategy

Every thumbnail must win a 1-2 second decision loop.

### The 3-Step Viewer Psychology Flow

1. **Visual Stun Gun** — Something stops the scroll. The viewer switches from passive scanning to active comprehension.
2. **Title Value Hunt** — The viewer reads the title, hunting for a desire loop (educational: "will this help me?") or interest loop (entertainment: "what happens next?").
3. **Visual Validation** — The viewer goes BACK to the thumbnail to confirm the title's promise. If it supports the title and they trust it, they click.

If the thumbnail doesn't stop the scroll, they never read the title (fails at step 1). If it doesn't reinforce the title, they're confused and bounce (fails at step 3).

### Thumbnail + Title Synergy

- **Thumbnail text must COMPLEMENT the title, never repeat it.** Title = "How to Write a Killer Script" → thumbnail text = "basically cheating", not "Script Writing".
- **Thumbnail text triggers the pain or the solution.**
- Title communicates the WHAT, thumbnail communicates the FEELING.

### The Desire Loop

Before designing, answer: core desire? specific pain point? solution/transformation? curiosity loop ("If I click, will I be able to ___?")?

### The 6 Stun Gun Elements (max 3 per thumbnail)

1. **Color contrast** — vivid colors that pop, and contrast against competitors in the niche.
2. **Large face with emotion** — emotion > recognition for smaller channels; it matches the viewer's feeling.
3. **Visually compelling graphic** — immediately represents the desire loop.
4. **Big text, numbers, or dollars** — large round numbers are magnets.
5. **Red circles or arrows** — sparingly.
6. **Aesthetic imagery** — cinematic, symmetrical, soothing.

### Composition Types

- **Symmetrical** — subject centered, balanced
- **Asymmetrical (Rule of Thirds)** — subject offset ~1/3, rest filled with elements
- **A→B Split** — transformation, before/after, contrast

### Desire Loop Visualization

A graphic shows the **end state**, the **process**, the **before → after**, or the **pain point**.

---

## Generation Pipeline

**Never generate everything (person + scene + logos + text) in one pass.** Layers:
- **Higgsfield generates:** background scenes, visual elements, lighting, composition
- **Higgsfield edits:** real logo insertion, person integration, relighting
- **The user adds in their editor (Figma/Canva/Photoshop):** text in brand fonts, real SVG logos if an edit fails

**Cost gate.** Before each paid batch, say how many images, which model, and the estimate (`estimate_image_cost`), then wait for an explicit "go". A correction is not a go.

### Step 1: Get the Topic and Visual Assets

Only ask for the **video topic or title**. Figure out text, colors and direction yourself, within `user-config.md`. Do ask, in the same message, which logos, products, tools or screenshots must appear.

### Step 1b: Research Competitor Thumbnails (optional)

```bash
bun .claude/skills/youtube-thumbnail/scripts/search-examples.ts \
  --query "{video topic}" --top 5 --min-views 10000
```

Needs `APIFY_TOKEN`. Without it, download a few known thumbnails directly: `https://img.youtube.com/vi/{VIDEO_ID}/maxresdefault.jpg`. Review them with the `Read` tool: composition, colors, text, face vs graphics.

### Step 2: Define the Desire Loop & Design 4 Concepts

Work through the desire loop, then write **4 genuinely different concepts**, varying visual elements, color direction, composition type and desire-loop angle (see the variation table below). Write each as a short brief, then as a scene prompt.

**Rules:**
- **Never generate text in the image.** Describe where text WILL go and leave that space empty.
- **Keep the bottom-right corner clear** (YouTube timestamp).
- **Describe where the person WILL go** ("the right 40 % of the frame is dark empty space reserved for a person").

#### Fetch Reference Assets

Logos, icons, screenshots that must be real. Save to `output/youtube-thumbnail/{today}/{video-slug}/refs/` and validate:

```bash
curl -sL "https://example.com/logo.png" -o "output/youtube-thumbnail/{today}/{video-slug}/refs/logo.png" && \
file "output/youtube-thumbnail/{today}/{video-slug}/refs/logo.png"
```

If `file` says `HTML document`, the download failed: delete it and use another source (Wikimedia Commons, GitHub raw, official press kit). SVG to PNG on macOS: `qlmanage -t -s 400 -o /tmp/ icon.svg`. **Never pass a reference that contains text you don't want copied** (the model repaints it as gibberish).

### Step 3: Generate 4 Scene Drafts (NO person, NO text)

Upload the refs once (`resources/higgsfield.md`, Uploading). Then one `generate_image_batch` with the 4 concepts:

- `model: "auto"`, `aspect_ratio: "16:9"`, draft quality (`quality: "medium"`, `resolution: "1k"`)
- `medias`: only the refs that concept uses, role `image_references`
- prompt: the scene prompt (template below), stating "NO PERSON, NO TEXT"

Wait with `jobs_wait`, show the 4 with `show_generation_by_ids`, download them to `output/youtube-thumbnail/{today}/{video-slug}/a.jpg` … `d.jpg`.

### Step 4: Comparison Grid & Pick a Direction

```bash
bun .claude/skills/youtube-thumbnail/scripts/combine-thumbnails.ts \
  --images "output/youtube-thumbnail/{today}/{video-slug}/a.jpg" \
           "output/youtube-thumbnail/{today}/{video-slug}/b.jpg" \
           "output/youtube-thumbnail/{today}/{video-slug}/c.jpg" \
           "output/youtube-thumbnail/{today}/{video-slug}/d.jpg" \
  --output "output/youtube-thumbnail/{today}/{video-slug}/comparison.jpg" \
  --labels "A" "B" "C" "D"
```

Present the grid. Ask which direction to pursue (and what to change). Regenerate the chosen one at final quality (`quality: "high"`, `resolution: "2k"`) passing the draft's `job_id` as reference, if it needs polishing.

### Step 5: Insert Real Logos (edit)

Use the edit model that keeps everything untargeted unchanged (`resources/higgsfield.md`, Models). `medias`: the chosen scene (job_id) + the logo (media_id).

```
Take the first image exactly as it is. Do NOT change anything about the layout, background, icons, colors or lighting. The ONLY change: place the logo from the second image into {specific location}, blending it naturally with the existing lighting.
```

**Screens and dashboards:** for a real screenshot on a monitor or phone in the scene, a local perspective paste is exact and free:

```bash
python3 .claude/skills/youtube-thumbnail/scripts/screen-composite.py \
  SCENE.jpg SCREENSHOT.png OUT.jpg TLx,TLy TRx,TRy BRx,BRy BLx,BLy [--glow]
```

(corners of the screen in the scene, in pixels, order TL TR BR BL). Then optionally relight with the edit model.

### Step 6: Add the Person

Skip if `user-config.md` says no face. Three paths, in order of preference:

**Path A — Trained Soul (best likeness from text).** If `user-config.md` has a Soul ID: generate the person posed and lit for the scene with `model: "soul_2"` (check the exact id with `models_explore`), `soul_id`, the emotion and pose from the concept, background matching the scene. Then composite into the scene with the edit model (scene = image 1, Soul render = image 2): "place the person from image 2 on the {side}, behind the foreground elements, relit to match the scene".

**Path B — Headshot references.** Edit model with `medias`: the ORIGINAL headshot first (identity), then the scene (layout). Never chain edits of edits: each new attempt starts again from the original headshot, or the face drifts. Ask for the real face shape ("same face, not a model-like version").

**Path C — User composite + relight (100 % likeness).** Give the user the scene, they paste their real cutout in Figma/Photoshop and send the rough composite back. Edit model:

```
Take this image exactly as it is. The person on the {side} was pasted from a separate photo. Relight their face and skin to match the scene — {warm orange glow / cool blue rim light} on face, glasses and skin from the scene's light sources. Blend the edges naturally. Do NOT change the scene or any other element.
```

Generate 2-4 variants (pose, light), grid them with `combine-thumbnails.ts`, let the user pick.

### Step 7: Deliver

Download the final to `output/youtube-thumbnail/{today}/{video-slug}/final.jpg` (16:9, at least 1280x720). The user adds text in their editor with their brand font. Remind them: complements the title, 3-5 words max, readable at 320x180, not over the face, bottom-right clear.

---

## Prompt Template (scene only)

```
A professional YouTube video thumbnail scene, 16:9. NO PERSON. NO TEXT, no letters, no numbers, no watermark.

BACKGROUND:
{background mood from user-config: e.g. darkened real-world scene relevant to the topic, cinematic grading, real texture and depth, never a flat solid void}. {color direction} tones.

VISUAL ELEMENTS ({side opposite the person}):
{elements, each with position}. "Use the {logo/screenshot} from reference image N as {element}, placed {position}." Maximum 3 distinct elements, legible at 320x180.

RESERVED SPACE:
The {right|left} 40 % of the frame is empty, darker space reserved for a person composited later. The {upper area} is kept clear for 3-5 words of text added later. The bottom-right corner stays empty.

STYLE:
{style notes from user-config}. Professional, high-contrast, clean, layered depth. Not cluttered.
```

### Varying the 4 Concepts

| Dimension | Concept A | Concept B | Concept C | Concept D |
|-----------|-----------|-----------|-----------|-----------|
| **Desire loop angle** | End state (result) | Process (method) | Before → After | Pain point |
| **Visual focus** | App icons + logo | Dashboard/data | Code/terminal | Product mockup |
| **Planned text** | Punchy feeling word | No text | Big number / amount | Pain-trigger word |
| **Colors** | Warm accent (orange, gold) | Cool accent (blue, cyan) | Bold red/magenta | Minimal high contrast |
| **Person emotion** | Confident smile | Shocked/surprised | Curious, pointing | Serious, direct |
| **Layout** | Asymmetrical | Symmetrical | A→B split | Lots of negative space |

Stay inside the palette and rules of `user-config.md` while varying.

---

## Quality Checklist

### Technical
- [ ] Person recognizable, clear emotion, correct side, ~40 % of frame
- [ ] Background matches the user's mood, never a flat void
- [ ] 3 elements max, all legible at 320x180
- [ ] Space left for text, text never over the face
- [ ] Bottom-right clear
- [ ] No gibberish text painted anywhere (walls, screens, signs)
- [ ] 16:9, at least 1280x720

### Psychology Flow
- [ ] **Stun gun** — would it stop a scrolling thumb next to competitors?
- [ ] **Title value hunt** — does it make you want to read the title?
- [ ] **Visual validation** — does it reinforce the title's promise?

### Strategy
- [ ] Planned text complements the title, doesn't repeat it
- [ ] Desire loop is clear
- [ ] Face, colors and text serve the same emotion

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Higgsfield tools not found | Connector missing or signed out: Settings > Connectors > Higgsfield, then restart. |
| "Could not process image" on a downloaded ref | The file is HTML. Check with `file`, delete, use another source. |
| Billing rejection / out of credits | Call `show_plans_and_credits` as the tool says, tell the user, stop. |
| Gibberish text in the image | Remove refs that contain text; add "plain surfaces, no writing, no characters" to the prompt. |
| Face drifts or looks like a model | Restart from the ORIGINAL headshot as first reference, or use the Soul, or Path C. |
| Logo edit changes the whole scene | Use the keep-unchanged edit model; repeat "do NOT change anything else"; or paste the logo yourself and only relight. |
| One job of the batch fails | The others are fine; resubmit only that one. Never resubmit after a timeout before `jobs_wait` gives the outcome. |
| search-examples.ts fails | `APIFY_TOKEN` missing or Apify down. Skip, it's optional. |

---

## Output Format

```
output/youtube-thumbnail/{today}/{video-slug}/
  refs/            logos, screenshots
  a.jpg … d.jpg    scene drafts
  comparison.jpg
  {chosen}-logo.jpg
  {chosen}-face-1.jpg …
  final.jpg
```
