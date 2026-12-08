# User Configuration

Claude reads this file before every step. Run `steps/00-setup.md` to fill it interactively, or fill it by hand.

---

## Identity

- **Name/Brand**: 
- **Language**: English

## Person

- **Use face in thumbnails**: yes/no
- **Higgsfield Soul ID**: (filled if a Soul was trained during setup; best likeness)
- **Headshot folder**: resources/headshots/ (original photos, always the first reference for identity)
- **Subject description**: (e.g. "a woman with curly hair and glasses"; keep the real face shape)
- **Default placement**: (e.g. "right side, ~40 % of the width, shoulders-up")

## Visual Direction

- **Background mood**: (e.g. "dark cinematic", "bright and clean", "warm natural lighting")
- **Color palette**: (e.g. "dark bg + bright cyan accents", "white bg + bold red")
- **Composition preference**: (e.g. "face right, graphics left", "centered face", "no face, graphics only")
- **Typography direction** (added in post, never generated): (fonts and styles)
- **Text approach**: (e.g. "2-3 words", "numbers only", "no text")
- **Aesthetic rules**: (e.g. "always high contrast", "never cluttered")
- **Things to avoid**: (e.g. "no glow effects", "no pastel", "no red arrows")

## Reference Thumbnails

1. 
2. 
3. 

## Style Notes

(Written during setup: a concise style brief)

## API Keys

- Image generation: **Higgsfield connector only** (no API key).
- `APIFY_TOKEN` in `resources/.env` — optional, competitor thumbnail search.

## Skill Dependencies

- [ ] `marketing-psychology` — desire loop analysis (optional)
- [ ] `copywriting` — thumbnail text (optional)
