# Step 00 — Setup

First-time configuration. Run once before using the skill.

## 1. Install dependencies

```bash
cd .claude/skills/youtube-thumbnail && bun install
```

## 2. API Keys

Create `resources/.env` with:
```
REPLICATE_API_TOKEN=your_token_here
APIFY_TOKEN=your_token_here
```

- Replicate: replicate.com/account/api-tokens (required)
- Apify: apify.com/account/integrations (optional — for YouTube competitor search)

## 3. Add Headshots

Drop headshot photos (PNG or JPG) into `resources/headshots/`. Tips:
- Clear, well-lit face
- Multiple angles and expressions give more options
- Shoulders-up or waist-up framing works best
- If you don't use your face in thumbnails, skip this

## 4. Define Your Visual Style

This is the most important part. Ask the user:

> "How do you want your thumbnails to look? You can either:
> 
> **Option A** — Drop 3-5 YouTube video links where you love the thumbnail style. I'll analyze them and extract your visual direction.
> 
> **Option B** — Describe your style in words. For example:
> - 'Dark, cinematic backgrounds with bright cyan accents. My face on the right, bold white text upper-left. High contrast, no clutter.'
> - 'Clean, bright thumbnails. No face — just product shots and big numbers. Minimal text, lots of white space.'
> - 'Moody purple/blue tones. Split compositions showing before/after. Handwritten-style text.'
> 
> **Option C** — Both. Give me links AND a description."

### If the user gives YouTube links (Option A or C)

1. For each link, download the thumbnail:
   ```bash
   bun .claude/skills/youtube-thumbnail/scripts/search-examples.ts \
     --query "{video title or topic from URL}" \
     --top 1 --min-views 0
   ```
   Or manually fetch the thumbnail URL from the video.

2. Read each thumbnail with the Read tool to analyze visually.

3. Extract patterns across all reference thumbnails:
   - Background treatment (dark/bright/textured/solid)
   - Color palette (dominant colors, accent colors)
   - Composition (where face goes, where graphics go, where text goes)
   - Typography style (bold/thin, serif/sans, handwritten)
   - Text usage (amount of text, type of text, placement)
   - Element density (minimal vs. busy)
   - Person treatment (face present? emotion? size? position?)
   - Distinctive patterns (arrows, circles, split layouts, collages)

4. Write a concise **Style Notes** section summarizing the extracted patterns.

### If the user describes in words (Option B or C)

Capture their description and translate it into the same structured format.

### After collecting style direction

Fill out `resources/user-config.md` with all the information gathered:
- Identity (name, language, subject description)
- Visual Direction fields
- Reference thumbnail paths (if provided)
- Style Notes (the extracted/described style brief)

Confirm with the user: "Here's your style profile. Does this look right?"

## 5. Done

Confirm: "Setup complete. Run `/youtube-thumbnail` with a video topic to generate thumbnails."
