#!/usr/bin/env bun
/**
 * Search YouTube for high-performing videos and download their thumbnails as style examples.
 * Uses Apify's streamers/youtube-scraper actor.
 *
 * Usage:
 *   bun scripts/search-examples.ts --query "claude code tutorial" --top 5
 *   bun scripts/search-examples.ts --query "AI agents" --top 3 --min-views 50000
 *
 * Environment:
 *   APIFY_TOKEN must be set (or present in resources/.env or project .env)
 *
 * Output:
 *   Downloads thumbnails to --output-dir (default: output/youtube-thumbnail/examples/)
 *   Prints a JSON manifest to stdout with metadata for each downloaded thumbnail.
 */

import { parseArgs } from "util";
import { existsSync, readFileSync, mkdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";

const __dir = dirname(fileURLToPath(import.meta.url));

const ACTOR_ID = "streamers~youtube-scraper";

const { values: args } = parseArgs({
  args: process.argv.slice(2),
  options: {
    query: { type: "string" },
    top: { type: "string", default: "5" },
    "min-views": { type: "string", default: "0" },
    "output-dir": { type: "string", default: "output/youtube-thumbnail/examples" },
  },
  strict: true,
});

function loadDotenv() {
  const candidates = [
    join(__dir, "../resources/.env"),
    join(process.cwd(), ".env"),
  ];
  for (const envPath of candidates) {
    if (existsSync(envPath)) {
      for (const line of readFileSync(envPath, "utf8").split("\n")) {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith("#") && trimmed.includes("=")) {
          const [key, ...rest] = trimmed.split("=");
          process.env[key.trim()] ??= rest.join("=").trim();
        }
      }
      break;
    }
  }
}

function slugify(text: string, maxLen = 40): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s-]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, maxLen);
}

async function downloadThumbnail(url: string, outputPath: string): Promise<boolean> {
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)" },
    });
    if (!response.ok) {
      console.error(`  Warning: HTTP ${response.status} from ${url}`);
      return false;
    }
    const buf = Buffer.from(await response.arrayBuffer());
    const header = buf.subarray(0, 256).toString("latin1");
    if (header.includes("<!DOCTYPE") || header.includes("<html")) {
      console.error(`  Warning: Got HTML instead of image from ${url}`);
      return false;
    }
    if (buf.length < 100) {
      console.error(`  Warning: File too small (${buf.length} bytes)`);
      return false;
    }
    mkdirSync(dirname(outputPath), { recursive: true });
    await sharp(buf).jpeg({ quality: 90 }).toFile(outputPath);
    return true;
  } catch (err) {
    console.error(`  Warning: Failed to download ${url}: ${err}`);
    return false;
  }
}

async function main() {
  if (!args.query) {
    console.error("Usage: bun search-examples.ts --query <topic> [--top 5] [--min-views 10000]");
    process.exit(1);
  }

  loadDotenv();

  const token = process.env.APIFY_TOKEN;
  if (!token) {
    console.error("Error: APIFY_TOKEN not set");
    process.exit(1);
  }

  const top = parseInt(args.top ?? "5", 10);
  const minViews = parseInt(args["min-views"] ?? "0", 10);

  console.error(`Searching YouTube for: ${args.query}`);

  // Run actor synchronously — waits for completion and returns dataset items directly
  const runUrl = `https://api.apify.com/v2/acts/${ACTOR_ID}/run-sync-get-dataset-items?token=${token}`;
  const runResp = await fetch(runUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      searchKeywords: args.query,
      maxResults: Math.max(top * 4, 20), // fetch more than needed to account for filtering
    }),
    signal: AbortSignal.timeout(120_000), // 2 min timeout
  });

  if (!runResp.ok) {
    console.error(`Error: Apify API returned ${runResp.status}: ${await runResp.text()}`);
    process.exit(1);
  }

  type ApifyVideo = {
    id?: string;
    title?: string;
    url?: string;
    thumbnailUrl?: string;
    viewCount?: number;
    channelName?: string;
  };

  const videos = (await runResp.json()) as ApifyVideo[];

  if (!videos.length) {
    console.error("No videos found for this query.");
    process.exit(1);
  }

  console.error(`Found ${videos.length} videos`);

  // Filter, sort by views, take top N
  const filtered = videos
    .filter((v) => (v.viewCount ?? 0) >= minViews)
    .sort((a, b) => (b.viewCount ?? 0) - (a.viewCount ?? 0))
    .slice(0, top);

  if (!filtered.length) {
    console.error(`No videos found with >= ${minViews} views.`);
    process.exit(1);
  }

  console.error(`\nTop ${filtered.length} videos by views:`);
  filtered.forEach((v, i) =>
    console.error(`  ${i + 1}. [${(v.viewCount ?? 0).toLocaleString()} views] ${v.title}`)
  );

  const outputDir = args["output-dir"]!;
  const querySlug = slugify(args.query!);
  const manifest: unknown[] = [];

  for (let i = 0; i < filtered.length; i++) {
    const v = filtered[i];
    if (!v.thumbnailUrl) {
      console.error(`  Skipping video ${i + 1}: no thumbnail URL`);
      continue;
    }
    const filename = `${querySlug}-${i + 1}.jpg`;
    const outputPath = join(outputDir, filename);
    console.error(`  Downloading thumbnail ${i + 1}: ${(v.title ?? "").slice(0, 60)}...`);
    if (await downloadThumbnail(v.thumbnailUrl, outputPath)) {
      manifest.push({
        path: outputPath,
        title: v.title,
        views: v.viewCount,
        channel: v.channelName ?? "",
        url: v.url,
      });
    }
  }

  if (!manifest.length) {
    console.error("Error: Failed to download any thumbnails.");
    process.exit(1);
  }

  console.error(`\nDownloaded ${manifest.length} thumbnails to ${outputDir}/`);
  console.log(JSON.stringify(manifest, null, 2));
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
