/**
 * Make the web-sized copies of large source images.
 *
 * The originals in public/ stay as the sourced files (see docs/asset-sources.md).
 * Pages use the copies listed here. Run after replacing an original:
 *
 *   node scripts/optimize-images.mjs
 */
import sharp from 'sharp';
import { stat } from 'node:fs/promises';

const jobs = [
  // Header mark is shown at ~27px; hero mark at up to 220px.
  { from: 'public/brand/mark.jpg', to: 'public/brand/mark-64.webp', width: 64 },
  { from: 'public/brand/mark.jpg', to: 'public/brand/mark-440.webp', width: 440 },
  { from: 'public/brand/app-icon-1024.png', to: 'public/brand/apple-touch-icon.png', width: 180, png: true },
  // Homepage mascots are shown at up to 220px / 190px.
  { from: 'public/media/stow-squirrel.png', to: 'public/media/stow-squirrel-220.webp', width: 220, lossless: true },
  { from: 'public/media/stow-squirrel.png', to: 'public/media/stow-squirrel-440.webp', width: 440, lossless: true },
  { from: 'public/media/mijiabar-swallow.png', to: 'public/media/mijiabar-swallow-190.webp', width: 190, lossless: true },
  { from: 'public/media/mijiabar-swallow.png', to: 'public/media/mijiabar-swallow-380.webp', width: 380, lossless: true },
  { from: 'public/media/octoshot-yijiang.png', to: 'public/media/octoshot-yijiang-220.webp', width: 220 },
  { from: 'public/media/octoshot-yijiang.png', to: 'public/media/octoshot-yijiang-440.webp', width: 440 },
  // Product icons are shown at 42–72px.
  { from: 'public/mijiabar/assets/icon.png', to: 'public/media/mijiabar-icon-144.webp', width: 144 },
  { from: 'public/media/letterbee-icon.png', to: 'public/media/letterbee-icon-144.webp', width: 144, lossless: true },
  { from: 'public/media/agentkey-icon.png', to: 'public/media/agentkey-icon-144.webp', width: 144, lossless: true },
  { from: 'public/media/splatty-icon.png', to: 'public/media/splatty-icon-144.webp', width: 144, lossless: true },
  { from: 'public/media/clipboard-icon.png', to: 'public/media/clipboard-icon-144.webp', width: 144, lossless: true },
  { from: 'public/media/pdf-reader-icon.png', to: 'public/media/pdf-reader-icon-144.webp', width: 144, lossless: true },
  { from: 'public/media/jiyi-icon.png', to: 'public/media/jiyi-icon-144.webp', width: 144, lossless: true },
  // Stow screenshot is shown at up to 640px wide.
  { from: 'public/stow/assets/grid-light.webp', to: 'public/media/stow-grid-light-640.webp', width: 640 },
  { from: 'public/stow/assets/grid-light.webp', to: 'public/media/stow-grid-light-1280.webp', width: 1280 },
];

for (const job of jobs) {
  const image = sharp(job.from).resize({ width: job.width, withoutEnlargement: true });
  const encoded = job.png
    ? image.png({ compressionLevel: 9 })
    : image.webp(job.lossless ? { lossless: true } : { quality: 82, effort: 6 });
  await encoded.toFile(job.to);
  const [before, after] = await Promise.all([stat(job.from), stat(job.to)]);
  console.log(`${job.to}  ${(after.size / 1024).toFixed(1)} KB  (from ${(before.size / 1024).toFixed(0)} KB)`);
}
