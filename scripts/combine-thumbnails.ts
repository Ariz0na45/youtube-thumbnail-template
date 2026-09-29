#!/usr/bin/env bun
/**
 * Combine 4 thumbnail images into a 2x2 comparison grid.
 *
 * Usage:
 *   bun scripts/combine-thumbnails.ts \
 *     --images a.png b.png c.png d.png \
 *     --output comparison.png \
 *     --labels A B C D
 *
 * Requires: sharp (bun add sharp in skill directory)
 */

import { parseArgs } from "util";
import { existsSync, mkdirSync } from "fs";
import { dirname } from "path";
import sharp from "sharp";

const { values: args } = parseArgs({
  args: process.argv.slice(2),
  options: {
    images: { type: "string", multiple: true },
    output: { type: "string" },
    labels: { type: "string", multiple: true },
  },
  strict: true,
});

function makeLabelSvg(label: string, width: number, fontSize: number): Buffer {
  const pad = 12;
  const margin = 16;
  const approxTextW = label.length * fontSize * 0.6;
  const badgeW = approxTextW + pad * 2;
  const badgeH = fontSize + pad * 2;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${badgeH + margin * 2}">
    <rect x="${margin}" y="${margin}" width="${badgeW}" height="${badgeH}" rx="8" fill="rgba(0,0,0,0.78)"/>
    <text x="${margin + pad}" y="${margin + pad + fontSize * 0.85}" font-family="Helvetica,Arial,sans-serif" font-size="${fontSize}" font-weight="bold" fill="white">${label}</text>
  </svg>`;
  return Buffer.from(svg);
}

async function main() {
  const images = args.images ?? [];
  const outputPath = args.output;
  const labels = args.labels ?? ["A", "B", "C", "D"];

  if (!images.length || !outputPath) {
    console.error("Usage: bun combine-thumbnails.ts --images a.png b.png c.png d.png --output comparison.png");
    process.exit(1);
  }

  if (images.length !== 4) {
    console.error(`Warning: Expected 4 images, got ${images.length}. Grid may look uneven.`);
  }

  for (const img of images) {
    if (!existsSync(img)) {
      console.error(`Error: Image not found: ${img}`);
      process.exit(1);
    }
  }

  // Load first image to get target dimensions
  const firstMeta = await sharp(images[0]).metadata();
  const targetW = firstMeta.width ?? 1280;
  const targetH = firstMeta.height ?? 720;

  const gap = 8;
  const gridW = targetW * 2 + gap;
  const gridH = targetH * 2 + gap;

  // Positions for 2x2 grid
  const positions = [
    { left: 0, top: 0 },
    { left: targetW + gap, top: 0 },
    { left: 0, top: targetH + gap },
    { left: targetW + gap, top: targetH + gap },
  ];

  const composites: sharp.OverlayOptions[] = [];

  for (let i = 0; i < images.length && i < 4; i++) {
    const imgBuf = await sharp(images[i])
      .resize(targetW, targetH)
      .png()
      .toBuffer();

    composites.push({ input: imgBuf, left: positions[i].left, top: positions[i].top });

    // Add label badge overlay
    if (labels[i]) {
      const fontSize = Math.max(28, Math.floor(targetW / 20));
      const labelSvg = makeLabelSvg(labels[i], targetW, fontSize);
      composites.push({
        input: labelSvg,
        left: positions[i].left,
        top: positions[i].top,
      });
    }
  }

  mkdirSync(dirname(outputPath), { recursive: true });

  await sharp({
    create: { width: gridW, height: gridH, channels: 3, background: { r: 20, g: 20, b: 20 } },
  })
    .composite(composites)
    .jpeg({ quality: 95 })
    .toFile(outputPath);

  console.log(`Comparison grid saved to: ${outputPath}`);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
