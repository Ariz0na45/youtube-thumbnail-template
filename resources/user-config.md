# User Configuration

Fill this out before first use. Claude reads this file before every step.

Run **Step 00 — Setup** to configure interactively, or fill it out manually.

---

## Identity

- **Name/Brand**: 
- **Language**: English

## Headshots

- **Headshot folder**: resources/headshots/
- **Subject description**: (used in prompts — e.g., "a woman with curly hair and glasses", "bald man with a beard in his 30s")
- **Use face in thumbnails**: yes/no (some creators prefer graphics-only)

## Visual Direction

Filled during Step 00 setup — from description or reference thumbnails.

- **Background mood**: (e.g., "dark cinematic", "bright and clean", "neon/cyberpunk", "warm natural lighting")
- **Color palette**: (e.g., "dark bg + bright cyan accents", "white bg + bold red", "moody purple/blue tones")
- **Composition preference**: (e.g., "face right, graphics left", "centered face", "no face — graphics only", "split before/after")
- **Typography direction**: (e.g., "bold heavy sans-serif", "handwritten casual", "clean minimal", "mixed — headline bold + accent italic")
- **Text approach**: (e.g., "always include 2-3 words", "numbers/stats only", "no text — visual only")
- **Aesthetic rules**: (e.g., "always high contrast", "never cluttered", "cinematic color grading", "clean and minimal")
- **Things to avoid**: (e.g., "no glow effects", "no pastel colors", "no stock photo look", "no red arrows")

## Reference Thumbnails

YouTube URLs or saved paths to thumbnails that define the style you want. Claude analyzes these during setup to extract your visual direction.

1. 
2. 
3. 
4. 
5. 

## Style Notes

(Generated during Step 00 after analyzing reference thumbnails — Claude writes a concise style brief here)



## API Keys

Set in `resources/.env`:
- `REPLICATE_API_TOKEN` — required (replicate.com/account/api-tokens)
- `APIFY_TOKEN` — optional, for competitor thumbnail search (apify.com/account/integrations)

## Skill Dependencies

Mark as installed or not. If not installed, Claude handles the task directly.

- [ ] `marketing-psychology` — for desire loop analysis (optional)
- [ ] `copywriting` — for thumbnail text crafting (optional)
