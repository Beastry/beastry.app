/**
 * Keeps public/stow/ in step with Stow's page, which is made in website/ in Beastry/stow
 * and public only here, at https://beastry.app/stow/.
 *
 * What changed there since the commit in src/data/stow-source.json is merged into our page line by line,
 * so what this site adds (the frame, the first screen, the mascot card, sized pictures) stays.
 *
 * Run: node scripts/import-stow.mjs          bring over what is new, then run product-pages.mjs and the tests
 *      node scripts/import-stow.mjs --check  only say whether something is new (exit code 1 if so)
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const recordPath = join(root, 'src/data/stow-source.json');

/** Three-way merge of a page. Returns the text and the number of places that need a person. */
export function mergePage(ours, base, theirs) {
  const folder = mkdtempSync(join(tmpdir(), 'stow-page-'));
  try {
    const files = Object.entries({ ours, base, theirs }).map(([name, text]) => {
      writeFileSync(join(folder, name), text);
      return join(folder, name);
    });
    const names = ['this site', 'last import', 'Beastry/stow'].flatMap((name) => ['-L', name]);
    const { status, stdout, stderr } = spawnSync('git', ['merge-file', '-p', ...names, ...files], { encoding: 'utf8' });
    if (status === null || status > 127) throw new Error(`git merge-file: ${stderr}`);
    return { text: stdout, conflicts: status };
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

/** Pictures that only Stow's README uses are not part of the site. */
export const belongsToSite = (path) => path.startsWith('website/') && !path.startsWith('website/assets/readme/');

async function main() {
  const record = JSON.parse(readFileSync(recordPath, 'utf8'));
  const token = process.env.GITHUB_TOKEN;
  const load = async (url, tries = 4) => {
    const response = await fetch(url, { headers: token ? { authorization: `Bearer ${token}` } : {} });
    if (response.status >= 500 && tries > 1) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      return load(url, tries - 1);
    }
    if (!response.ok) throw new Error(`${response.status} ${url}`);
    return Buffer.from(await response.arrayBuffer());
  };
  const file = (commit, path) => load(`https://raw.githubusercontent.com/${record.repo}/${commit}/${path}`);

  const compare = JSON.parse(await load(`https://api.github.com/repos/${record.repo}/compare/${record.commit}...main`));
  if (compare.files.length >= 300) throw new Error('GitHub lists at most 300 files; import from an earlier commit first.');
  const changed = compare.files.filter(({ filename }) => belongsToSite(filename));
  const latest = compare.commits.at(-1)?.sha ?? record.commit;
  if (!changed.length) return console.log(`public/stow/ is in step with ${record.repo} at ${latest.slice(0, 7)}`);

  if (process.argv.includes('--check')) {
    console.log(`New in ${record.repo} since ${record.commit}:`);
    for (const { status, filename } of changed) console.log(`  ${status} ${filename}`);
    process.exitCode = 1;
    return;
  }

  for (const { status, filename } of changed) {
    const target = join(root, 'public/stow', filename.slice('website/'.length));
    if (status === 'removed' || status === 'renamed') {
      console.log(`by hand: ${filename} was ${status}`);
    } else if (filename === 'website/index.html') {
      const [base, theirs] = await Promise.all([record.commit, latest].map(async (commit) => String(await file(commit, filename)).replaceAll('{{REPO_URL}}', `https://github.com/${record.repo}`)));
      const { text, conflicts } = mergePage(readFileSync(target, 'utf8'), base, theirs);
      writeFileSync(target, text);
      console.log(conflicts ? `by hand: ${conflicts} conflict(s) marked in public/stow/index.html` : 'merged public/stow/index.html');
    } else {
      const bytes = await file(latest, filename);
      const hash = (data) => createHash('sha256').update(data).digest('hex');
      // A published picture keeps its bytes, because browsers have it cached under that name.
      if (existsSync(target) && !filename.endsWith('.md')) {
        if (hash(readFileSync(target)) !== hash(bytes)) console.log(`by hand: ${filename} has new bytes and needs a new name here`);
        continue;
      }
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, bytes);
      console.log(`copied ${filename}`);
    }
  }
  writeFileSync(recordPath, `${JSON.stringify({ ...record, commit: latest.slice(0, 7) }, null, 2)}\n`);
  console.log(`recorded ${latest.slice(0, 7)}. Now run: node scripts/product-pages.mjs && npm test`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
