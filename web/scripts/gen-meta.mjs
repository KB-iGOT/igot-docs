/* Build-time metadata the app cannot compute in the browser:
   - dates: last git commit date per docs folder (shown as "Last Updated")
   - diagrams: number of Mermaid diagrams and design-diagram images in the docs the site publishes
     (visible feature tabs and the platform pages; unlinked files in docs/ are not counted)
   - search.json: the headings (h2–h4) of every published document and the glossary terms, for the header search
   Writes src/data/generated/meta.json and search.json (git-ignored; regenerated before dev/build). */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const docs = join(here, '..', '..', 'docs');
const out = join(here, '..', 'src', 'data', 'generated', 'meta.json');
const searchOut = join(here, '..', 'src', 'data', 'generated', 'search.json');

const mdFiles = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name.endsWith('.md')) mdFiles.push(p);
  }
})(docs);

const dates = {};
for (const dir of new Set(mdFiles.map((f) => dirname(f)))) {
  const key = relative(docs, dir).split('\\').join('/');
  if (!key) continue;
  try {
    const d = execFileSync('git', ['log', '-1', '--format=%cs', '--', dir], { encoding: 'utf8' }).trim();
    if (d) dates[key] = d;
  } catch {
    /* no git: pages simply show no date */
  }
}

/* the Markdown the site shows: visible tabs of features.json, plus the platform-level pages */
const features = JSON.parse(readFileSync(join(here, '..', 'src', 'data', 'features.json'), 'utf8'));
const published = new Set(['platform/system-architecture.md', 'platform/monitoring.md', 'platform/glossary.md',
  'data-pipeline/etl-analytics/ARCHITECTURE.md', 'data-pipeline/etl-analytics/JOB_DETAILS.md', 'data-pipeline/etl-analytics/DATA_DICTIONARY.md']);
for (const f of features) for (const t of f.tabs) if (!t.hidden && t.source.type === 'markdown') published.add(t.source.path);

let diagrams = 0;
for (const f of mdFiles.filter((p) => published.has(relative(docs, p).split('\\').join('/')))) {
  const text = readFileSync(f, 'utf8');
  diagrams += (text.match(/^```mermaid/gm) || []).length;
  if (/(context-diagram|hld|lld)\.md$/.test(f)) diagrams += (text.match(/!\[[^\]]*\]\(|<img\b/g) || []).length;
}

/* ---- search index ----
   Heading ids must match what the app gives rendered headings (src/lib/docHtml.ts: GitHub-style slug,
   "-1", "-2" … for repeats), so a result can scroll to its section. */
const slug = (text) => text.trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
/** heading text as it renders: links, emphasis, code marks and HTML tags removed */
const plain = (md) => md
  .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
  .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
  .replace(/<[^>]+>/g, '')
  .replace(/[*_`]/g, '')
  .replace(/&amp;/g, '&')
  .trim();

const paths = [];    // published document paths, referenced by index
const headings = []; // [path index, text, id]
const terms = [];    // [term, meaning]
for (const f of mdFiles) {
  const path = relative(docs, f).split('\\').join('/');
  if (!published.has(path)) continue;
  const pi = paths.push(path) - 1;
  const seen = new Map();
  let fence = false;
  for (const line of readFileSync(f, 'utf8').split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) { fence = !fence; continue; }
    if (fence) continue;
    const m = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (!m) continue;
    const text = plain(m[2]);
    const base = slug(text);
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    if (m[1].length >= 2 && m[1].length <= 4 && text) headings.push([pi, text, n ? `${base}-${n}` : base]);
  }
  if (path === 'platform/glossary.md') {
    for (const line of readFileSync(f, 'utf8').split('\n')) {
      const t = line.match(/^\|\s*\*\*(.+?)\*\*\s*\|\s*(.+?)\s*\|\s*$/);
      if (t) terms.push([plain(t[1]), plain(t[2])]);
    }
  }
}

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ dates, diagrams }, null, 2) + '\n');
writeFileSync(searchOut, JSON.stringify({ paths, headings, terms }) + '\n');
console.log(`meta: ${Object.keys(dates).length} dated folders, ${diagrams} diagrams; search: ${headings.length} headings, ${terms.length} glossary terms`);
