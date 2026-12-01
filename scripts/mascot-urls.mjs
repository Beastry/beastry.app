/**
 * Content-addressed names for mascot files the site displays.
 * A published URL keeps its bytes. When the bytes change, the next name is a new hash.
 */
import { createHash } from 'node:crypto';

export function shaPrefix(bytes, length) {
  return createHash('sha256').update(bytes).digest('hex').slice(0, length);
}

export function hashedUrl(stem, ext, bytes, hashLen) {
  return `/media/h/${stem}-${shaPrefix(bytes, hashLen)}.${ext}`;
}

/**
 * Keep `previousUrl` when the file already there is the new art.
 * Otherwise publish `/media/h/<stem>-<hash>.<ext>` so a cached URL cannot keep the old bytes.
 */
export function nextPublishedUrl({ previousUrl, previousBytes, nextBytes, stem, ext, hashLen }) {
  if (previousBytes && Buffer.compare(previousBytes, nextBytes) === 0) return previousUrl;
  return hashedUrl(stem, ext, nextBytes, hashLen);
}

/** Read the four published squirrel/swallow URLs out of src/data/mascot-urls.ts. */
export function readPublishedUrls(source) {
  const pick = (name, key) => {
    const body = source.match(new RegExp(`export const ${name} = \\{([\\s\\S]*?)\\} as const`))?.[1] ?? '';
    const url = body.match(new RegExp(`${key}: '([^']+)'`))?.[1];
    if (!url) throw new Error(`missing ${name}.${key} in mascot-urls.ts`);
    return url;
  };
  return {
    stowPng: pick('stowSquirrel', 'png'),
    stow220: pick('stowSquirrel', 'webp220'),
    stow440: pick('stowSquirrel', 'webp440'),
    swallowPng: pick('mijiabarSwallow', 'png'),
    swallow190: pick('mijiabarSwallow', 'webp190'),
    swallow380: pick('mijiabarSwallow', 'webp380'),
  };
}
