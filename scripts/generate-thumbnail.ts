#!/usr/bin/env bun
/**
 * Generate a YouTube thumbnail using Replicate's Nano Banana models.
 *
 * Usage:
 *   bun scripts/generate-thumbnail.ts \
 *     --prompt "detailed prompt" \
 *     --output path/to/output.jpg \
 *     --quality draft|final
 *
 *   Optional:
 *     --headshot path/to/headshot.jpg   # sent as image_input[0]
 *     --reference path/to/ref.jpg ...   # sent as image_input[1..n]
 *     --no-style                        # skip brand-style.md append
 *
 * Models:
 *   draft → google/nano-banana-2  (1K, fast, for 4-concept exploration)
 *   final → google/nano-banana-pro (4K, high quality, for chosen concept)
 *
 * Environment:
 *   REPLICATE_API_TOKEN must be set (or present in resources/.env or project .env)
 */

import { parseArgs } from "util";
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "fs";
import { resolve, dirname, join } from "path";
import { fileURLToPath } from "url";

const __dir = dirname(fileURLToPath(import.meta.url));

const MODELS = {
  draft: {
    endpoint: "https://api.replicate.com/v1/models/google/nano-banana-2/predictions",
    resolution: "1K",
    extra: { image_search: false, google_search: false },
  },
  final: {
    endpoint: "https://api.replicate.com/v1/models/google/nano-banana-pro/predictions",
    resolution: "4K",
    extra: { safety_filter_level: "block_only_high", allow_fallback_model: false },
  },
} as const;

const { values: args } = parseArgs({
  args: process.argv.slice(2),
  options: {
    prompt: { type: "string" },
    output: { type: "string" },
    quality: { type: "string", default: "draft" },
    headshot: { type: "string", multiple: true },
    reference: { type: "string", multiple: true },
    "no-style": { type: "boolean" },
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

function validateImageFile(path: string): void {
  if (!existsSync(path)) {
    console.error(`Error: File not found: ${path}`);
    process.exit(1);
  }
  const header = readFileSync(path).subarray(0, 256).toString("latin1");
  if (header.includes("<!DOCTYPE") || header.includes("<html") || header.includes("<HTML")) {
    console.error(`Error: '${path}' is an HTML file, not an image.`);
    process.exit(1);
  }
}

function toDataUri(imagePath: string): string {
  validateImageFile(imagePath);
  const buf = readFileSync(imagePath);
  const ext = imagePath.split(".").pop()?.toLowerCase() ?? "jpg";
  const mimeMap: Record<string, string> = {
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    webp: "image/webp",
    avif: "image/avif",
  };
  const mime = mimeMap[ext] ?? "image/jpeg";
  return `data:${mime};base64,${buf.toString("base64")}`;
}

async function main() {
  if (!args.prompt || !args.output) {
    console.error(
      "Usage: bun generate-thumbnail.ts --prompt <text> --output <path> --quality draft|final"
    );
    process.exit(1);
  }

  const quality = args.quality as "draft" | "final";
  if (!MODELS[quality]) {
    console.error(`Error: --quality must be "draft" or "final", got "${quality}"`);
    process.exit(1);
  }

  loadDotenv();

  const token = process.env.REPLICATE_API_TOKEN;
  if (!token) {
    console.error("Error: REPLICATE_API_TOKEN not set");
    process.exit(1);
  }

  let prompt = args.prompt!;

  // Append brand style guide unless --no-style
  if (!args["no-style"]) {
    const stylePath = join(__dir, "../resources/brand-style.md");
    if (existsSync(stylePath)) {
      prompt += `\n\nBRAND STYLE GUIDE (follow these rules):\n${readFileSync(stylePath, "utf8").trim()}`;
    }
  }

  // Build image_input array: headshots first, then references
  const imageInput: string[] = [
    ...(args.headshot ?? []).map(toDataUri),
    ...(args.reference ?? []).map(toDataUri),
  ];

  const model = MODELS[quality];
  console.error(`Generating thumbnail (${quality} / ${model.resolution})...`);

  const response = await fetch(model.endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Prefer: "wait",
    },
    body: JSON.stringify({
      input: {
        prompt,
        resolution: model.resolution,
        image_input: imageInput,
        aspect_ratio: "16:9",
        output_format: "jpg",
        ...model.extra,
      },
    }),
    signal: AbortSignal.timeout(180_000), // 3 min timeout
  });

  if (!response.ok) {
    console.error(`Error: Replicate API ${response.status}: ${await response.text()}`);
    process.exit(1);
  }

  type ReplicateResponse = {
    status: string;
    output?: string | string[];
    error?: string;
  };

  let data = (await response.json()) as ReplicateResponse & { urls?: { get?: string } };

  if (data.error) {
    console.error(`Error: Replicate returned error: ${data.error}`);
    process.exit(1);
  }

  // Poll if prediction hasn't completed yet
  if (data.status !== "succeeded" && data.status !== "failed" && data.urls?.get) {
    const pollUrl = data.urls.get;
    const maxWait = 300_000; // 5 min
    const interval = 5_000;  // 5 sec
    const start = Date.now();
    console.error(`Prediction still ${data.status}, polling...`);
    while (Date.now() - start < maxWait) {
      await new Promise(r => setTimeout(r, interval));
      const pollRes = await fetch(pollUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });
      data = (await pollRes.json()) as ReplicateResponse & { urls?: { get?: string } };
      console.error(`  status: ${data.status}`);
      if (data.status === "succeeded" || data.status === "failed") break;
    }
  }

  if (data.error) {
    console.error(`Error: Replicate returned error: ${data.error}`);
    process.exit(1);
  }

  if (data.status !== "succeeded") {
    console.error(`Error: Prediction status is "${data.status}", expected "succeeded"`);
    process.exit(1);
  }

  // output can be a string URL or array of URLs
  const outputUrl = Array.isArray(data.output) ? data.output[0] : data.output;
  if (!outputUrl) {
    console.error("Error: No output URL in Replicate response");
    process.exit(1);
  }

  // Download the generated image
  const imgResponse = await fetch(outputUrl);
  if (!imgResponse.ok) {
    console.error(`Error: Failed to download generated image: ${imgResponse.status}`);
    process.exit(1);
  }

  const outputPath = resolve(args.output!);
  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, Buffer.from(await imgResponse.arrayBuffer()));
  console.log(`Thumbnail saved to: ${outputPath}`);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
