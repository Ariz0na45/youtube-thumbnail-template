# YouTube Thumbnail Generator

Generate professional YouTube thumbnails using AI. Produces 4 different concept variations, a comparison grid, and a final 4K version.

## What it does

1. You give a video topic
2. Claude researches competitor thumbnails in your niche
3. Designs 4 completely different concepts based on your visual style
4. Generates drafts (1K) for quick comparison
5. You pick a direction
6. Generates final (4K) version
7. Iterate until perfect

## Setup

1. Copy to `.claude/skills/youtube-thumbnail/`
2. Run `cd .claude/skills/youtube-thumbnail && bun install`
3. Copy `resources/.env.example` to `resources/.env` and add your API keys
4. Run `/youtube-thumbnail` — Step 00 will configure your visual style

## Requirements

- **bun** runtime
- **Replicate API token** (required) — for AI image generation
- **Apify API token** (optional) — for YouTube competitor thumbnail search

## Credits

Built by Tyler Germain ([@itstylergermain](https://twitter.com/itstylergermain)) at [Friday Labs](https://fridaylabs.com).
