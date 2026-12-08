# YouTube Thumbnail Generator

Generate professional YouTube thumbnails with Higgsfield. 4 different scene concepts, a comparison grid, real logos inserted, then your face added and relit.

## What it does

1. You give a video topic
2. Claude researches competitor thumbnails in your niche (optional)
3. Designs 4 different concepts in your visual style
4. Generates the 4 scenes (no person, no text) and a comparison grid
5. You pick a direction
6. Inserts real logos and screenshots, then adds you (trained Soul, your photos, or your own composite relit)
7. You add the text in your editor with your brand font

## Setup

1. Copy to `.claude/skills/youtube-thumbnail/`
2. Run `cd .claude/skills/youtube-thumbnail && bun install`
3. Connect Higgsfield in Claude: Settings > Connectors > Higgsfield
4. Optional: copy `resources/.env.example` to `resources/.env` and add an Apify token
5. Run `/youtube-thumbnail` — Step 00 configures your style and your face (Soul training)

## Requirements

- **bun** runtime
- **Higgsfield connector** with credits (required) — all image generation
- **Apify API token** (optional) — competitor thumbnail search
- **python3 + Pillow** (optional) — exact screenshot placement on screens

## Credits

Built by Tyler Germain ([@itstylergermain](https://twitter.com/itstylergermain)) at [Friday Labs](https://fridaylabs.com).
