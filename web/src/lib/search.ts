import { features, hubs, visibleTabs, getFeature, tabForDoc } from './catalog';
import { docPageFor, docPages } from './docPages';

export type SearchKind = 'hub' | 'feature' | 'page' | 'doc' | 'term' | 'section';

export interface SearchItem {
  label: string;
  kind: SearchKind;
  /** in-app route; a section result carries ?s=<heading id> so the document scrolls to it */
  to: string;
  keywords: string;
  /** second line under the label: where a section lives, or what a glossary term means */
  hint?: string;
}

const RANK: Record<SearchKind, number> = { hub: 0, feature: 1, page: 2, term: 3, doc: 4, section: 5 };

/** Hubs, features, every feature's documents, and the platform pages (docPages.ts). Always available. */
export const searchIndex: SearchItem[] = [
  ...hubs.map((h) => ({ label: h.name, kind: 'hub' as const, to: `/hubs/${h.id}`, keywords: h.id })),
  { label: 'Platform hubs', kind: 'hub', to: '/hubs', keywords: 'all hubs overview' },
  { label: 'All features (A–Z)', kind: 'page', to: '/features', keywords: 'all features list index a-z' },
  ...features.map((f) => ({ label: f.title, kind: 'feature' as const, to: `/features/${f.id}`, keywords: `${f.id} ${f.summary}` })),
  { label: 'Platform Overview', kind: 'page', to: '/platform-overview', keywords: 'platform architecture hld overview layers gateway kong services' },
  { label: 'ETL Analytics', kind: 'page', to: '/etl-analytics', keywords: 'data pipeline etl analytics jobs warehouse reports cb-core-data' },
  { label: 'API Documentation', kind: 'page', to: '/api-docs', keywords: 'api swagger openapi endpoints rest' },
  ...docPages.map((d) => ({ label: d.title, kind: 'page' as const, to: `/${d.route}`, keywords: d.keywords })),
  ...features.flatMap((f) =>
    visibleTabs(f).filter((t) => t.key !== 'overview').map((t) => ({
      label: `${f.title} · ${t.label}`, kind: 'doc' as const, to: `/features/${f.id}/${t.key}`, keywords: `${f.id} ${t.key}`,
    })),
  ),
];

/** where a published document is shown: a feature tab or a platform page */
function routeForDoc(path: string): { to: string; where: string } | null {
  const tab = tabForDoc(path);
  if (tab) {
    const f = getFeature(tab.featureId)!;
    const first = visibleTabs(f)[0]?.key === tab.tab.key;
    return { to: first ? `/features/${f.id}` : `/features/${f.id}/${tab.tab.key}`, where: `${f.title} · ${tab.tab.label}` };
  }
  const page = docPageFor(path);
  return page ? { to: `/${page.route}`, where: page.title } : null;
}

interface SearchData { paths: string[]; headings: [number, string, string][]; terms: [string, string][] }

/** Document headings and glossary terms, built by scripts/gen-meta.mjs. Loaded on first use (it is large). */
let deep: SearchItem[] | null = null;
let loading: Promise<SearchItem[]> | null = null;
export function loadDeepIndex(): Promise<SearchItem[]> {
  if (deep) return Promise.resolve(deep);
  loading ??= import('../data/generated/search.json').then((m) => {
    const data = (m.default ?? m) as unknown as SearchData;
    const routes = data.paths.map(routeForDoc);
    const items: SearchItem[] = data.terms.map(([term, meaning]) => ({
      label: term, kind: 'term' as const, to: `/glossary?t=${encodeURIComponent(term)}`, keywords: '', hint: meaning,
    }));
    for (const [pi, text, id] of data.headings) {
      const r = routes[pi];
      if (r) items.push({ label: text, kind: 'section', to: `${r.to}?s=${encodeURIComponent(id)}`, keywords: '', hint: r.where });
    }
    deep = items;
    return items;
  });
  return loading;
}

/** every word of the query must appear (in any order) in the label, keywords or hint */
export function search(query: string, limit = 14): SearchItem[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const q = words.join(' ');
  const scored: { it: SearchItem; s: number }[] = [];
  for (const it of [...searchIndex, ...(deep ?? [])]) {
    const label = it.label.toLowerCase();
    const hay = `${label} ${it.keywords.toLowerCase()} ${it.kind === 'term' ? (it.hint ?? '').toLowerCase() : ''}`;
    if (!words.every((w) => hay.includes(w))) continue;
    /* label matches beat keyword/definition matches; exact and prefix matches first */
    const inLabel = words.every((w) => label.includes(w));
    const s = RANK[it.kind] + (label === q ? -20 : label.startsWith(q) ? -10 : inLabel ? 0 : 8);
    scored.push({ it, s });
  }
  /* one hit per route: features and their sections often repeat */
  const seen = new Set<string>();
  return scored
    .sort((a, b) => a.s - b.s || a.it.label.length - b.it.label.length)
    .map((x) => x.it)
    .filter((it) => (seen.has(it.to) ? false : (seen.add(it.to), true)))
    .slice(0, limit);
}
