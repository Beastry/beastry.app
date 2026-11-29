import { ELEMENT_NODE, parse, walkSync, type Node } from 'ultrahtml';

/**
 * Remove every element whose `lang` attribute equals `drop` (the other language),
 * unless it is marked `data-keep-lang`.
 *
 * Works on source offsets instead of re-serializing, so the HTML Astro produced is kept
 * byte for byte apart from the removed ranges. Runs at build time for static pages and
 * on each request in `astro dev`.
 */
export function keepLanguage(html: string, drop: string): string {
  const ranges: Array<[number, number]> = [];
  const removed = new Set<Node>();

  walkSync(parse(html), (node, parent) => {
    if (parent && removed.has(parent)) {
      removed.add(node);
      return;
    }
    if (node.type !== ELEMENT_NODE) return;
    const attrs = node.attributes ?? {};
    if (attrs.lang !== drop || 'data-keep-lang' in attrs) return;
    const loc = node.loc;
    if (!loc?.[0] || !loc?.[1]) return;
    removed.add(node);
    ranges.push([loc[0].start, loc[1].end]);
  });

  if (ranges.length === 0) return html;
  ranges.sort((a, b) => a[0] - b[0]);
  let out = '';
  let cursor = 0;
  for (const [start, end] of ranges) {
    if (start < cursor) continue;
    out += html.slice(cursor, start);
    cursor = end;
  }
  return out + html.slice(cursor);
}
