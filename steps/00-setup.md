# Step 00 — Setup

First-time configuration, or "reconfigure my thumbnail style". Fills `resources/user-config.md`.

## 1. Install dependencies

```bash
cd .claude/skills/youtube-thumbnail && bun install
```

## 2. Connect Higgsfield

All images are generated with the Higgsfield connector. Look for its tools with ToolSearch (`"higgsfield generate_image"`). If missing: Claude *Settings > Connectors* > add **Higgsfield**, sign in, restart the session. Then call `balance` to confirm the account has credits.

Optional: `APIFY_TOKEN` in `resources/.env` (apify.com/account/integrations) for competitor thumbnail search.

## 3. The person

Ask: "Do you want your face in your thumbnails?"

- **No** → set "Use face in thumbnails: no" and skip to 4.
- **Yes** → ask for 5-20 clear photos of their face (different angles and expressions, good light, shoulders-up). Put 3-5 of the best in `resources/headshots/`.
  Then offer to **train a Higgsfield Soul** with the photos (about 10 minutes, gives the best likeness): open `soul_train_wizard` and let the user follow it. Write the resulting Soul ID in `user-config.md`. If they decline, the skill uses the headshots as references.

## 4. Visual style

Ask:

> "How do you want your thumbnails to look?
> **A** — Send 3-5 YouTube video links whose thumbnails you love. I'll extract your style.
> **B** — Describe it in words (e.g. 'dark cinematic backgrounds, bright cyan accents, my face on the right, bold white text upper-left').
> **C** — Both."

### Links (A or C)

1. Download each thumbnail: `https://img.youtube.com/vi/{VIDEO_ID}/maxresdefault.jpg` into `output/youtube-thumbnail/examples/`, check with `file`.
2. Read each one, then extract: background treatment, palette, composition (face / graphics / text placement), typography style, amount and type of text, element density, person treatment, distinctive patterns.

### Words (B or C)

Translate the description into the same structure.

## 5. Write the config

Fill every section of `resources/user-config.md` (Identity, Person, Visual Direction, Reference Thumbnails, Style Notes). Show it and ask: "Here's your thumbnail style profile. Does this look right?"

## 6. Done

"Setup complete. Run `/youtube-thumbnail` with a video topic."
