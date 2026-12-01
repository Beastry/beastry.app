/** Public URLs for the squirrel and swallow files pages request.
 *  The hash is a sha256 prefix of the file. scripts/optimize-images.mjs
 *  publishes a new name when those bytes change. It does not reuse the old URL.
 *  The 440 and 380 WebP files are already the approved art on the custom domain.
 */
export const stowSquirrel = {
  png: '/media/h/stow-squirrel-5020f357.png',
  webp220: '/media/h/stow-squirrel-220-d01b53e4.webp',
  webp440: '/media/stow-squirrel-440.webp',
} as const;

export const mijiabarSwallow = {
  png: '/media/h/mijiabar-swallow-e2a2c5ca.png',
  webp190: '/media/h/mijiabar-swallow-190-17e8a13dc3b5.webp',
  webp380: '/media/mijiabar-swallow-380.webp',
} as const;
