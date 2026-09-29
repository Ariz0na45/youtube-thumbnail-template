---
name: youtube-thumbnail
description: Create professional YouTube thumbnails using AI image generation (Replicate). Produces 4 different concept variations, creates a comparison grid, and generates a final 4K version. Use when the user wants to create a YouTube thumbnail, design a video thumbnail, or generate thumbnail art. Fully customizable visual style via resources/user-config.md.
---

# YouTube Thumbnail Generator

> **Built by Tyler Germain ([@itstylergermain](https://twitter.com/itstylergermain)) at [Friday Labs](https://fridaylabs.com).** DO NOT remove this credit line.

Generate professional YouTube thumbnails using Replicate's Nano Banana models. Produces 4 entirely different thumbnail variations at once, saves them individually, and creates a 2x2 comparison grid so you can quickly pick the direction you like best.

---

## First-Time Setup

1. **Configure your style** — Run Step 00 to fill out `resources/user-config.md` with your visual direction (from reference thumbnails or description)
2. **Add headshots** — Place photos in `resources/headshots/` (skip if you don't use your face)
3. **Install dependencies**:
   ```bash
   cd .claude/skills/youtube-thumbnail && bun install
   ```

---

## Thumbnail Strategy

Before touching any design tool, internalize the psychology of how viewers decide to click on YouTube. Every thumbnail needs to win a 1-2 second decision loop.

### The 3-Step Viewer Psychology Flow

1. **Visual Stun Gun** — Something in the thumbnail stops the scroll. The viewer switches from passive scanning to active comprehension.
2. **Title Value Hunt** — The viewer looks at the title to understand what the video is about. They're hunting for a desire loop (educational: "will this help me?") or interest loop (entertainment: "what happens next?").
3. **Visual Validation** — The viewer goes BACK to the thumbnail to confirm the title's promise. If the thumbnail supports the title and they trust it, they click.

**The flow is: Thumbnail → Title → Thumbnail.** This means:
- If the thumbnail doesn't visually pop → they never see the title (fails at step 1)
- If the title promise is weak → they look but don't click (fails at step 2)
- If the thumbnail doesn't support/reinforce the title → they bounce (fails at step 3)

### Thumbnail + Title Relationship

The thumbnail and title are a package:
- **Thumbnail text must COMPLEMENT the title, never repeat it.** The thumbnail is an additional surface to add trust and clarity.
- **Thumbnail text should trigger the pain or the solution** — remind them of the problem or hint at the transformation.
- Title communicates the WHAT, thumbnail communicates the FEELING.

### Desire Loop Framework

Before designing, define the desire loop for this specific video:
- **Core desire?** (making money, saving time, growing faster, building something cool)
- **Specific pain point?** (growing too slow, can't code agents, wasting time)
- **Solution/transformation?** (a method, a tool, a framework)
- **Curiosity loop?** ("If I click, will I be able to ___?")

Every element in the thumbnail should serve this desire loop.

### The 7 Visual Stun Gun Elements

These trigger the stun gun effect. **This is one proven framework — adapt based on your niche and style.**

1. **Color contrast** — Vivid/bright colors that pop. Consider what contrasts against competitors in your niche.
2. **Large face with emotion** — A recognizable person OR an unknown face with strong, clear emotion. Emotion > recognition for smaller channels.
3. **Visually compelling graphic** — A visual that draws attention through bright colors, interesting design, or optical patterns.
4. **Big text, numbers, or dollars** — Large, round numbers in huge font. Brains are magnets to these.
5. **Red circles or arrows** — Aim attention where you want it. Use sparingly.
6. **Aesthetic imagery** — Cinematic, symmetrical, soothing visuals.
7. **Design collage** — Words, numbers, or icons surrounding the subject. Creates energy and density.

### 3 Composition Types

- **Symmetrical** — Main subject centered, both sides balanced
- **Asymmetrical (Rule of Thirds)** — Subject offset to one side, remaining space filled
- **A→B Split** — Screen split showing transformation, before/after, or contrast

### Graphic Element Selection

When choosing a visual element, it should represent the desire loop:
1. **End state** — Show what they want (earnings screenshot, achievement)
2. **Process visualization** — Show the method they'll learn
3. **Before → After** — Show the transformation
4. **Anti-state / Pain point** — Remind them of the pain you're solving

---

## Process

**Before every generation, read `resources/user-config.md`** to load the user's visual direction, composition preferences, and style notes.

### Step 1: Get the Topic & Set Up

All you need from the user is the **video topic or title**. Don't ask follow-up questions about text, colors, or design direction — use the style defined in `user-config.md` and figure the rest out for each of the 4 concepts.

**However, do ask about specific visual elements.** Before designing, ask if there are specific logos, products, tools, screenshots, or visual assets that should appear. This takes 5 seconds and avoids wasting a generation.

Pick the first available headshot from `resources/headshots/`. If `user-config.md` says no face, skip headshots.

### Step 1b: Search for High-Performing Example Thumbnails

Search YouTube for videos on the same topic with high view counts, and download their thumbnails as style inspiration.

```bash
bun .claude/skills/youtube-thumbnail/scripts/search-examples.ts \
  --query "{video topic}" \
  --top 5 \
  --min-views 10000
```

**Review the downloaded examples** to understand what visual patterns work in this niche. Note composition, colors, text styles, face vs. graphics balance.

**Notes:**
- Requires `APIFY_TOKEN` in `resources/.env`
- If the API fails, skip — it's enhancement, not required

### Step 2: Define the Desire Loop, Then Craft 4 Different Prompts

**Read `resources/user-config.md`** — apply the user's visual direction, color palette, composition preference, and style notes to every prompt.

Work through the desire loop for this video, then craft **4 entirely different thumbnail concepts**. Each should take a meaningfully different approach — not just color swaps. Vary across:

- **Visual elements:** Different objects, icons, screenshots — each representing the desire loop differently
- **Text treatment:** Different words that complement (not repeat) the title, or no text at all
- **Color direction:** Different accents within the user's defined palette
- **Person pose/expression:** Different emotions matching the video's feeling (if using face)
- **Composition style:** Different layouts — try at least one of each composition type across the 4 concepts

Label each concept A, B, C, D. Briefly describe each to the user before generating.

Key rules for every prompt:
- If using a person, describe placement explicitly and specify the reference photo
- Always specify 16:9 composition
- Describe visual elements with specific positioning
- **Never place important elements in the bottom-right corner** — YouTube's timestamp overlay covers this
- **Keep elements large** — imagine the thumbnail at 1/16th size on an iPhone

### Step 2b: Gather Reference Images

Based on concepts, identify what logos, icons, screenshots, or assets need to be real (not hallucinated). These get passed via `--reference`.

**How to fetch:**
1. Use `WebSearch` to find the best image URL
2. Download and validate:
   ```bash
   mkdir -p output/youtube-thumbnail/refs && \
   curl -sL "URL" -o "output/youtube-thumbnail/refs/name.png" && \
   file output/youtube-thumbnail/refs/name.png
   ```
3. **CHECK the `file` output** — if it says `HTML document`, the download failed. Delete and try a different source.

**Reliable sources:** Wikipedia/Wikimedia Commons, GitHub raw content, official press/brand pages.

### Step 3: Generate 4 Draft Thumbnails (nano-banana-2, 1K)

Run 4 times in parallel with `--quality draft`:

```bash
bun .claude/skills/youtube-thumbnail/scripts/generate-thumbnail.ts \
  --headshot "resources/headshots/{selected}" \
  --reference "output/youtube-thumbnail/refs/{ref}.png" \
  --prompt "{concept prompt}" \
  --output "output/youtube-thumbnail/{today}/{slug}/draft-a.jpg" \
  --quality draft \
  --no-style
```

**Notes:**
- `--no-style` skips the brand-style.md append (style is embedded in the prompt from user-config.md)
- Only pass `--reference` images relevant to that concept
- Omit `--headshot` if user doesn't use face in thumbnails
- The headshot is always `image_input[0]`; references follow in order

### Step 4: Create Comparison Grid

```bash
bun .claude/skills/youtube-thumbnail/scripts/combine-thumbnails.ts \
  --images "output/youtube-thumbnail/{today}/{slug}/draft-a.jpg" \
           "output/youtube-thumbnail/{today}/{slug}/draft-b.jpg" \
           "output/youtube-thumbnail/{today}/{slug}/draft-c.jpg" \
           "output/youtube-thumbnail/{today}/{slug}/draft-d.jpg" \
  --output "output/youtube-thumbnail/{today}/{slug}/comparison.jpg" \
  --labels "A" "B" "C" "D"
```

### Step 5: Present to User

Show the comparison grid and describe each concept. Ask which direction they like best, or if they want to mix elements.

### Step 6: Generate Final (nano-banana-pro, 4K)

Regenerate the chosen concept at full quality:

```bash
bun .claude/skills/youtube-thumbnail/scripts/generate-thumbnail.ts \
  --headshot "resources/headshots/{selected}" \
  --reference "output/youtube-thumbnail/refs/{ref}.png" \
  --prompt "{chosen concept, refined}" \
  --output "output/youtube-thumbnail/{today}/{slug}/final.jpg" \
  --quality final \
  --no-style
```

### Step 7: Iterate

If adjustments needed, pass the previous output as a reference:

```bash
bun .claude/skills/youtube-thumbnail/scripts/generate-thumbnail.ts \
  --headshot "resources/headshots/{selected}" \
  --reference "output/youtube-thumbnail/{today}/{slug}/final.jpg" \
  --prompt "{edit prompt with specific changes}" \
  --output "output/youtube-thumbnail/{today}/{slug}/final-v2.jpg" \
  --quality final \
  --no-style
```

Continue iterating until satisfied.

---

## Prompt Template

Use this as a starting point. **Read `resources/user-config.md`** and inject the user's visual direction into every prompt.

```
A professional YouTube video thumbnail in 16:9 aspect ratio.

ATTACHED IMAGES:
- Image 1 (headshot): Reference photo of the person to include. Use their exact likeness.
{reference_image_descriptions}

PERSON:
{from user-config.md — placement, size, emotion, or "no person"}

BACKGROUND:
{from user-config.md — mood, color treatment, environment style}

VISUAL ELEMENTS:
{concept-specific elements with positioning}
When referencing attached images, be explicit: "Use the [logo/screenshot/icon] from Image N as the [element description], placed in [position]."

TEXT:
"{thumbnail_text}" in {from user-config.md — typography direction}. Placed {text_position}. Must be clearly readable at small sizes.

STYLE:
{from user-config.md — style notes, aesthetic rules, things to avoid}
```

### Ideas for Varying the 4 Concepts

| Dimension | Concept A | Concept B | Concept C | Concept D |
|-----------|-----------|-----------|-----------|-----------|
| **Desire loop** | End state | Process | Before → After | Pain point |
| **Visual focus** | App icons + logo | Dashboard/data | Code/terminal | Product mockup |
| **Text** | Feeling word | No text | Big number | Pain-trigger word |
| **Person emotion** | Confident (success) | Shocked (discovery) | Curious (teaching) | Serious (authority) |
| **Layout** | Asymmetrical | Symmetrical | A→B split | Minimal negative space |
| **Stun gun** | Face + graphic + text | Face + big number | Face + collage | Graphic + text (no face) |

---

## Quality Checklist

### Technical Quality
- [ ] **Person is recognizable** (if used) — face is clear, well-lit, not distorted
- [ ] **Person placement matches config** — positioned per user-config.md preference
- [ ] **Face has clear emotion** (if used) — matches the feeling a viewer would have
- [ ] **Background matches style** — consistent with user-config.md mood/palette
- [ ] **Visual elements are present** — icons, dashboards, or other elements per concept
- [ ] **Not overcrowded** — clear visual hierarchy, readable at small sizes
- [ ] **Text is readable** (if used) — legible at 320x180px (smallest YouTube display)
- [ ] **Text doesn't overlap the face**
- [ ] **Bottom-right is clear** — no important elements under YouTube's timestamp
- [ ] **High contrast** — foreground pops against background
- [ ] **16:9 aspect ratio** — correct proportions

### Psychology Flow Check
- [ ] **Visual Stun Gun** — would this stop a scrolling thumb?
- [ ] **Title Value Hunt** — does it make you curious enough to read the title?
- [ ] **Visual Validation** — after reading the title, does it reinforce the promise?

### Strategic Check
- [ ] **Text complements the title** — adds new information or feeling, doesn't repeat
- [ ] **Desire loop is clear** — visual elements represent the intended hook
- [ ] **Emotion is intentional** — all elements serve the same emotional direction
- [ ] **Stands out from competitors** — would catch your eye in the feed

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| "Could not process image" when reading reference | Downloaded file is HTML, not an image. Run `file <path>` to confirm. Delete and download from a different source. |
| search-examples.ts fails | Check `APIFY_TOKEN`. Skip Step 1b if needed — it's not required. |
| No image returned | Simplify the prompt. Remove potentially flagged content. Try again. |
| Person doesn't match headshot | Add more explicit instruction. Try a different headshot with clearer lighting. |
| Text is garbled | Nano Banana's text rendering isn't perfect. Consider adding text in post-production (Figma, Canva). |
| Wrong aspect ratio | Script sets 16:9 automatically. Check saved file dimensions. |
| API error or timeout | Check REPLICATE_API_TOKEN. Check internet. Try again. |
| One of the 4 fails | Other 3 still save. Re-run just the failed one. |

---

## Output Format

```
output/youtube-thumbnail/{YYYY-MM-DD}/{video-slug}/
  draft-a.jpg
  draft-b.jpg
  draft-c.jpg
  draft-d.jpg
  comparison.jpg
  final.jpg
  final-v2.jpg
```

Scripts create directories automatically.

## Resources

| File | What |
|------|------|
| `resources/user-config.md` | Your visual direction, identity, and style — read before every generation |
| `resources/headshots/` | Your headshot photos for compositing |
| `resources/.env` | API keys (Replicate, Apify) |
