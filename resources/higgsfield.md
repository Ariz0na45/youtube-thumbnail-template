# Calling Higgsfield

The connector's tool names carry a prefix (`mcp__<id>__generate_image`). Load them with ToolSearch before the first call.

## Models

Check the current list with `models_explore` (`action: "list"`, `type: "image"`): models change, pick by their `purpose` field.

| Job | Model |
|-----|-------|
| Scene drafts and finals, edits with several references | `model: "auto"` (the default image model) |
| Edit that must keep everything else unchanged (logo insertion, relight, face on a real photo) | the model whose `purpose` says "edit of a supplied image that must keep everything untargeted unchanged" |
| The person from a trained Soul | `soul_2` (or the current Soul model) with `soul_id` from `user-config.md` |
| Vector icon or logo that doesn't exist as a file | the vector model (Recraft). Never for scenes. |

Draft = `quality: "medium"`, `resolution: "1k"`. Final = `quality: "high"`, `resolution: "2k"` (or `"4k"` for the delivered file). Always `aspect_ratio: "16:9"` for thumbnails.

## Uploading local files (refs, headshots, composites)

1. `media_upload` with `files: [{ filename: "logo.png" }, …]` (up to 20 at once).
2. PUT each file to its `upload_url`:
   ```bash
   curl -s -X PUT -H "Content-Type: image/png" --data-binary @"output/youtube-thumbnail/.../refs/logo.png" "<upload_url>"
   ```
3. `media_confirm` with the returned ids. Use the confirmed `media_id` in `medias[].value`.

A web image: `media_import_url`, then its `media_id`. A previous generation: pass its `job_id` directly. Never put an https URL in `medias`.

## Generating

- Several different prompts (the 4 concepts): `generate_image_batch`, then `jobs_wait` with the returned job ids (max 12 per call, repeat while `all_terminal` is false).
- One prompt, a few variants: `generate_image` with `count` 2-4.
- `medias: [{ "role": "image_references", "value": "<media_id or job_id>" }]`. Order matters: say in the prompt what image 1, 2, 3 are.
- If the tool returns `unlim_choice`, ask the user whether to use their unlimited allowance or credits, then repeat the call with `use_unlim` set.
- Show results with `show_generation_by_ids` (one call for the whole set).

## Downloading results

`jobs_wait` returns result URLs. Save each to the output folder:

```bash
curl -sL "<result_url>" -o "output/youtube-thumbnail/{today}/{video-slug}/a.jpg" && file "output/youtube-thumbnail/{today}/{video-slug}/a.jpg"
```
