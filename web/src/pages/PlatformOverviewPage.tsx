import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { COLBLURB, COLUMNS, GORDER, GROUPS, LINKS, NODES, type Column, type GroupId, type Node } from '../data/platformOverview';
import styles from './PlatformOverviewPage.module.css';

/* lookups built once from the data */
const byId: Record<string, Node> = {};
const byGroup: Partial<Record<GroupId, Node[]>> = {};
const adj: Record<string, string[]> = {};
const colOf = {} as Record<GroupId, string>;
const colById: Record<string, Column> = {};
COLUMNS.forEach((c) => { colById[c.id] = c; c.groups.forEach((g) => { colOf[g] = c.id; }); });
NODES.forEach((n) => { byId[n.id] = n; (byGroup[n.layer] ??= []).push(n); });
LINKS.forEach(([a, b]) => { (adj[a] ??= []).push(b); (adj[b] ??= []).push(a); });
const cidx = (colId: string) => COLUMNS.findIndex((c) => c.id === colId);
const colCount = (c: Column) => c.groups.reduce((a, g) => a + (byGroup[g] ?? []).length, 0);

interface State { focus: string | null; picked: string | null }

/** columns shown open: the picked component's column and its neighbours' columns, or the focused column and the two beside it */
function revealed({ focus, picked }: State): Record<string, boolean> {
  const r: Record<string, boolean> = {};
  if (picked) { r[colOf[byId[picked].layer]] = true; (adj[picked] ?? []).forEach((o) => { r[colOf[byId[o].layer]] = true; }); }
  else if (focus) {
    const i = cidx(focus); r[focus] = true;
    if (i > 0) r[COLUMNS[i - 1].id] = true;
    if (i < COLUMNS.length - 1) r[COLUMNS[i + 1].id] = true;
  }
  return r;
}

/** links to draw as wires: [from, to, sameColumn?] */
function visibleLinks(s: State): [Node, Node, boolean?][] {
  const r = revealed(s), out: [Node, Node, boolean?][] = [];
  LINKS.forEach(([x, y]) => {
    const a = byId[x], b = byId[y], ca = colOf[a.layer], cb = colOf[b.layer];
    if (!r[ca] || !r[cb]) return;
    if (ca === cb) { if (!s.picked || (x !== s.picked && y !== s.picked)) return; out.push([a, b, true]); return; }
    if (s.picked) { if (x !== s.picked && y !== s.picked) return; }
    else if (s.focus) { if (ca !== s.focus && cb !== s.focus) return; }
    out.push(cidx(ca) < cidx(cb) ? [a, b] : [b, a]);
  });
  return out;
}

function Pill({ n, small, cls }: { n: Node; small?: boolean; cls?: string }) {
  const G = GROUPS[n.layer];
  const style: CSSProperties = { borderColor: G.color, color: n.layer === 'ext' ? '#5A3D05' : G.color };
  return (
    <button type="button" data-id={n.id} style={style}
            className={[styles.pill, small && styles.sm, n.b && styles.b, cls].filter(Boolean).join(' ')}>
      {n.label}{n.b ? ' ◌' : ''}
      {!small && n.sub && <small>{n.sub}</small>}
    </button>
  );
}

/** The four-layer diagram: click a layer to focus it, a component to see what it talks to. */
function LayerStage() {
  const [state, setState] = useState<State>({ focus: null, picked: null });
  const [fullscreen, setFullscreen] = useState(false);
  const card = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null), wires = useRef<SVGSVGElement>(null);
  const stateRef = useRef(state); stateRef.current = state;

  const drawWires = useCallback(() => {
    const st = stage.current, svg = wires.current; if (!st || !svg) return;
    const s = stateRef.current, sr = st.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${sr.width} ${sr.height}`);
    let html = '';
    visibleLinks(s).forEach(([a, b, same]) => {
      const pa = st.querySelector(`[data-id="${a.id}"]`), pb = st.querySelector(`[data-id="${b.id}"]`); if (!pa || !pb) return;
      const ra = pa.getBoundingClientRect(), rb = pb.getBoundingClientRect(), col = GROUPS[a.layer].color;
      if (same) {
        const down = rb.top > ra.top;
        const sx = ra.right - sr.left - 14, sy = (down ? ra.bottom : ra.top) - sr.top, ex = rb.right - sr.left - 14, ey = (down ? rb.top : rb.bottom) - sr.top, ox = ra.right - sr.left + 16;
        html += `<path d="M${sx},${sy} C${ox},${sy} ${ox},${ey} ${ex},${ey}" fill="none" stroke="${col}" stroke-width="2.2" opacity=".9"/><circle cx="${ex}" cy="${ey}" r="3" fill="${col}"/>`;
        return;
      }
      const x1 = ra.right - sr.left, y1 = ra.top + ra.height / 2 - sr.top, x2 = rb.left - sr.left, y2 = rb.top + rb.height / 2 - sr.top;
      const dx = Math.max(30, (x2 - x1) * 0.5), ext = b.layer === 'ext';
      html += `<path d="M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}" fill="none" stroke="${col}" stroke-width="${s.picked ? 2.2 : 1.4}" opacity="${s.picked ? 0.9 : 0.55}"${ext ? ' stroke-dasharray="5 4"' : ''}/><circle cx="${x2}" cy="${y2}" r="3" fill="${col}"/>`;
    });
    svg.innerHTML = html;
  }, []);

  /* the columns animate their width for ~0.4 s: redraw the wires every frame until they settle */
  useLayoutEffect(() => {
    const until = performance.now() + 460; let raf = 0;
    const loop = () => { drawWires(); if (performance.now() < until) raf = requestAnimationFrame(loop); };
    loop();
    return () => cancelAnimationFrame(raf);
  }, [state, fullscreen, drawWires]);

  useEffect(() => {
    const onResize = () => drawWires();
    const onFs = () => { setFullscreen(!!document.fullscreenElement); setTimeout(drawWires, 300); };
    window.addEventListener('resize', onResize);
    document.addEventListener('fullscreenchange', onFs);
    return () => { window.removeEventListener('resize', onResize); document.removeEventListener('fullscreenchange', onFs); };
  }, [drawWires]);

  const focusCol = (id: string) => { if (id === 'ext') return; setState((s) => ({ picked: null, focus: s.focus === id ? null : id })); };
  const pick = (id: string) => setState((s) => {
    if (s.picked === id) return { ...s, picked: null };
    const c = colOf[byId[id].layer];
    return { picked: id, focus: c === 'ext' ? s.focus : c };
  });
  const reset = () => setState({ focus: null, picked: null });
  const toggleFullscreen = () => { if (document.fullscreenElement) document.exitFullscreen(); else card.current?.requestFullscreen?.(); };

  const r = revealed(state), any = !!(state.focus || state.picked);
  const pickCol = state.picked ? colOf[byId[state.picked].layer] : null;
  const rel = state.picked ? (adj[state.picked] ?? []) : [];
  const sameBelow = state.picked ? rel.some((x) => colOf[byId[x].layer] === pickCol) : false;

  let hint: string;
  if (state.picked) hint = `${byId[state.picked].label} — ${rel.length} connection${rel.length === 1 ? '' : 's'} shown`;
  else if (state.focus) {
    const i = cidx(state.focus);
    const nb = [i > 0 ? COLUMNS[i - 1].name : null, i < COLUMNS.length - 1 ? COLUMNS[i + 1].name : null].filter(Boolean);
    hint = `${colById[state.focus].name} focused — connections to ${nb.join(' and ')}`;
  } else hint = 'All layers shown — click a layer to focus it';

  const pillCls = (id: string) => [
    id === state.picked && styles.picked,
    id === state.picked && sameBelow && styles.gapped,
    (id === state.picked || rel.includes(id)) && styles.on,
  ].filter(Boolean).join(' ');

  const onStageClick = (e: React.MouseEvent) => {
    const t = e.target as HTMLElement;
    const p = t.closest<HTMLElement>('[data-id]'); if (p) { pick(p.dataset.id!); return; }
    const c = t.closest<HTMLElement>('[data-col]'); if (c) focusCol(c.dataset.col!);
  };

  const picked = state.picked ? byId[state.picked] : null;
  const relGroups: Partial<Record<GroupId, Node[]>> = {};
  rel.forEach((x) => { (relGroups[byId[x].layer] ??= []).push(byId[x]); });

  return (
    <div className={styles.stagecard} ref={card}>
      <div className={styles.tools}>
        <span>{hint}</span>
        <span>
          {any && <button type="button" onClick={reset}>Reset</button>}{' '}
          <button type="button" title="Full screen" onClick={toggleFullscreen}>{fullscreen ? '⤡ Exit full screen' : '⤢ Full screen'}</button>
        </span>
      </div>
      <div className={[styles.stage, any && styles.has, state.picked && styles.sel].filter(Boolean).join(' ')} ref={stage} onClick={onStageClick}>
        <svg className={styles.wires} ref={wires} />
        {COLUMNS.map((c, i) => {
          const multi = c.groups.length > 1, G0 = GROUPS[c.groups[0]];
          const color = multi ? '#2C3340' : G0.color, soft = multi ? '#F3F4F7' : G0.soft;
          const focus = any && ((state.focus === c.id && !state.picked) || pickCol === c.id);
          const cls = [styles.col, c.id === 'ext' && styles.ext, c.id === 'services' && styles.services,
            focus && styles.focus, any && r[c.id] && !focus && styles.reveal, any && !r[c.id] && styles.thin,
            pickCol === c.id && styles.haspick].filter(Boolean).join(' ');
          return (
            <Fragment key={c.id}>
              <div className={cls} data-col={c.id} style={{ borderColor: color }}>
                <div className={styles.face} style={{ background: soft }}>
                  {multi
                    ? <span className={styles.dots}>{c.groups.map((g) => <span key={g} className={styles.num} style={{ background: GROUPS[g].color }} title={GROUPS[g].name}>{c.n}</span>)}</span>
                    : <span className={styles.num} style={{ background: color }}>{c.n}</span>}
                  <span className={styles.vt}>{c.name}<small>{c.tag}</small></span>
                  <span className={styles.cnt} style={{ background: color }}>{colCount(c)}</span>
                </div>
                <div className={styles.body}>
                  <div className={styles.head} style={{ background: soft }}>
                    <span className={styles.num} style={{ background: color }}>{c.n}</span>
                    <span className={styles.ttl}>{c.name}<small>{c.tag} · {colCount(c)}</small></span>
                  </div>
                  <div className={styles.groups}>
                    {c.groups.map((g) => {
                      const G = GROUPS[g];
                      return (
                        <div key={g} className={styles.grp} style={{ borderColor: G.color }}>
                          {multi && (
                            <div className={styles.ghead} style={{ color: G.color }}>
                              <span className={styles.dot} style={{ background: G.color }}>{(byGroup[g] ?? []).length}</span>
                              {G.name}{G.sub && <small>{G.sub}</small>}
                            </div>
                          )}
                          <div className={styles.pills}>{(byGroup[g] ?? []).map((n) => <Pill key={n.id} n={n} cls={pillCls(n.id)} />)}</div>
                        </div>
                      );
                    })}
                  </div>
                  <div className={styles.blurb}>{COLBLURB[c.id] ?? G0.blurb}</div>
                </div>
              </div>
              {i < COLUMNS.length - 1 && <span className={styles.chev}>›</span>}
            </Fragment>
          );
        })}
      </div>
      <div className={styles.legend}>
        <span><i style={{ background: '#EF951E' }} />from portals</span><span><i style={{ background: '#4E5562' }} />from gateways</span>
        <span><i style={{ background: '#1B4CA1' }} />from iGOT services</span><span><i style={{ background: '#0F7A5E' }} />from Sunbird Knowlg</span>
        <span><i style={{ background: '#B45309' }} />from Sunbird Lern</span><span><i style={{ background: '#5B6472' }} />live stores</span>
        <span><i style={{ background: '#7B3FA0' }} />messaging</span><span><i style={{ background: '#0E7490' }} />analytics stores</span>
        <span><i style={{ background: '#C8933A', borderTop: '2px dashed #C8933A', height: 0 }} />external</span><span>◌ documented from contracts / config only</span>
      </div>
      {picked && (
        <div className={styles.detail} onClick={(e) => { const p = (e.target as HTMLElement).closest<HTMLElement>('[data-id]'); if (p) pick(p.dataset.id!); }}>
          <button type="button" className={styles.close} title="Close" onClick={() => setState((s) => ({ ...s, picked: null }))}>×</button>
          <div className={styles.eyebrow}><span className={styles.swatch} style={{ background: GROUPS[picked.layer].color }} />{GROUPS[picked.layer].name}</div>
          <h3>{picked.label}{picked.b ? ' ◌' : ''}</h3>
          {picked.sub && <p><code>{picked.sub}</code></p>}
          <p>{picked.owns}</p>
          {picked.details && picked.details.length > 0 && (
            <dl className={styles.facts}>
              {picked.details.map((d) => <Fragment key={d.k}><dt>{d.k}</dt><dd>{d.v}</dd></Fragment>)}
            </dl>
          )}
          <div className={styles.relHead}>Connected to</div>
          <div className={styles.rel}>
            {GORDER.filter((k) => relGroups[k]).map((k) => (
              <div key={k}><b>{GROUPS[k].name}</b><div className={styles.relPills}>{relGroups[k]!.map((m) => <Pill key={m.id} n={m} small />)}</div></div>
            ))}
          </div>
          {picked.repo && <p className={styles.repo}><a href={`https://github.com/KB-iGOT/${picked.repo}`}>github.com/KB-iGOT/{picked.repo}</a></p>}
          {picked.b && <div className={styles.bnote}><b>Verification boundary</b> — we know this component from how other services call it (API contracts, gateway routes, deployment config), but its source code has not been reviewed for this documentation. Treat its internal details as unconfirmed.</div>}
        </div>
      )}
    </div>
  );
}

const RG: Record<string, string> = { Portals: styles.rgC, Gateway: styles.rgG, Knowlg: styles.rgS, Lern: styles.rgL, iGOT: styles.rgI, Data: styles.rgD };
const Rg = ({ k }: { k: keyof typeof RG }) => <span className={`${styles.rg} ${RG[k]}`}>{k}</span>;

/** sub-header rows for the component table, in table order */
const LAYER_TITLES: Record<string, string> = {
  Gateway: 'Gateways (proxies and identity)',
  iGOT: 'iGOT services (built by Karmayogi Bharat)',
  Knowlg: 'Sunbird Knowlg (content, search, taxonomy; forked and customised)',
  Lern: 'Sunbird Lern (users, organisations, courses; forked and customised)',
};
const LAYER_ORDER = ['Gateway', 'iGOT', 'Knowlg', 'Lern'];

const COMPONENTS: [React.ReactNode, string, React.ReactNode, string, React.ReactNode][] = [
  [<code>sunbird-cb-uiproxy</code>, 'Gateway', <>Browser session, Keycloak token exchange, allow-listed <code>/apis</code> routes, forwards to Kong</>, '—', <a href="https://github.com/KB-iGOT/sunbird-cb-uiproxy">sunbird-cb-uiproxy</a>],
  ['Kong', 'Gateway', <>Public URI → internal service map (<code>sunbird-devops › kong-api</code>), JWT / CORS / ACL plugins</>, '—', <><a href="https://github.com/KB-iGOT/sunbird-devops">sunbird-devops</a> › kong-api</>],
  ['Keycloak', 'Gateway', 'Identity, login theme, realms, SSO clients (incl. marketplace partner SSO)', 'own DB', <><a href="https://github.com/KB-iGOT/sunbird-devops">sunbird-devops</a> › keycloak</>],
  [<code>sunbird-cb-ext</code>, 'iGOT', 'Registration orchestration, custom links, org creation/hierarchy, profile, karma points, competency-designation mapping, search-by directory', 'Cassandra · Elasticsearch · Redis · Postgres', <a href="https://github.com/KB-iGOT/sunbird-cb-ext">sunbird-cb-ext</a>],
  [<code>cb-ext-course-service</code>, 'iGOT', 'Karmayogi-specific course / enrolment extensions', 'Cassandra · Redis', <a href="https://github.com/KB-iGOT/cb-ext-course-service">cb-ext-course-service</a>],
  [<code>sunbird-cb-workflow</code>, 'iGOT', 'Approval workflows: user registration, domain, organisation, position, blended-program enrolment', 'Postgres', <a href="https://github.com/KB-iGOT/sunbird-cb-workflow">sunbird-cb-workflow</a>],
  [<code>frac-backend</code>, 'iGOT', 'FRAC competency taxonomy (parallel to the knowledge-platform framework)', 'Postgres', <a href="https://github.com/KB-iGOT/frac-backend">frac-backend</a>],
  ['Discussion family', 'iGOT', <><code>cb-discussion-service</code>, <code>cb-community-service</code>, <code>cb-comment-service</code>, meta-update consumers; language detection &amp; profanity via ML sidecar</>, 'Cassandra · Elasticsearch · Kafka', <><a href="https://github.com/KB-iGOT/cb-discussion-service">cb-discussion-service</a> · <a href="https://github.com/KB-iGOT/cb-community-service">cb-community-service</a> · <a href="https://github.com/KB-iGOT/cb-comment-service">cb-comment-service</a></>],
  ['Marketplace trio', 'iGOT', <><code>cb-pores-service</code> (partner master), <code>cios-content-service</code> (catalog ETL, partner sync), <code>cb_external_enrollment_service</code> (enrolment, licence limits)</>, 'Postgres · Elasticsearch · Cassandra · Redis · GCS', <><a href="https://github.com/KB-iGOT/cb-pores-service">cb-pores-service</a> · <a href="https://github.com/KB-iGOT/cios-content-service">cios-content-service</a> · <a href="https://github.com/KB-iGOT/cb_external_enrollment_service">cb_external_enrollment_service</a></>],
  [<code>notification-service</code>, 'iGOT', <>Email / notification dispatch, with <code>cb-notification-wrapper-service</code> in front</>, '—', <a href="https://github.com/KB-iGOT/notification-service">notification-service</a>],
  ['AI services', 'iGOT', <><code>nlp-search</code> keyword extraction, <code>ai-assessment-service</code>, AI CBP authoring, profanity model</>, 'Gemini / Vertex AI', <><a href="https://github.com/KB-iGOT/nlp-search">nlp-search</a> · <a href="https://github.com/KB-iGOT/ai-assessment-service">ai-assessment-service</a></>],
  [<code>cb-core-data</code>, 'iGOT', 'Nightly Spark / DuckDB stages: extract → pre-join → reports, warehouse, cache, karma, leaderboards', 'Postgres warehouse · BigQuery · Redis · Cassandra · GCS', <a href="https://github.com/KB-iGOT/cb-core-data">cb-core-data</a>],
  [<code>knowledge-platform</code>, 'Knowlg', 'content-service (lifecycle), search-service (Elasticsearch read), taxonomy / framework API', 'Neo4j · Elasticsearch · Cassandra · Redis', <a href="https://github.com/KB-iGOT/knowledge-platform">knowledge-platform</a>],
  [<code>knowledge-mw-service</code>, 'Knowlg', <>Legacy Node middleware relaying v1 composite search and content proxies to the current knowledge-platform services (<code>knowledge-mw-service:5000</code> in Kong)</>, '—', <a href="https://github.com/KB-iGOT/knowledge-mw-service">knowledge-mw-service</a>],
  [<code>sunbird-lms-service</code>, 'Lern', 'User accounts, organisations, roles, OTP, SSO user creation', 'Cassandra · Elasticsearch', <a href="https://github.com/KB-iGOT/sunbird-lms-service">sunbird-lms-service</a>],
  [<code>sunbird-course-service</code>, 'Lern', 'Batches, enrolments, content-state progress, external-course enrolment path', 'Cassandra · Redis', <a href="https://github.com/KB-iGOT/sunbird-course-service">sunbird-course-service</a>],
  [<code>knowledge-platform-jobs</code>, 'Knowlg', 'Flink jobs: search indexer, publish pipeline', 'Kafka → Elasticsearch · Neo4j', <a href="https://github.com/KB-iGOT/knowledge-platform-jobs">knowledge-platform-jobs</a>],
];

/** Static block diagram: the opening paragraphs in one picture (people → gateways → services → stores,
 *  Kafka between services, nightly ETL into the BI warehouse), inside the Google Cloud / GKE boundary. */
function BlockDiagram() {
  const box = (x: number, y: number, w: number, h: number, fill: string, stroke: string, title: string, lines: string[], dash?: boolean) => (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={10} fill={fill} stroke={stroke} strokeWidth={1.6} strokeDasharray={dash ? '5 4' : undefined} />
      <text x={x + w / 2} y={y + 22} textAnchor="middle" fontSize={13.5} fontWeight={800} fill={stroke}>{title}</text>
      {lines.map((l, i) => <text key={i} x={x + w / 2} y={y + 42 + i * 16} textAnchor="middle" fontSize={11.5} fill="#4E5562">{l}</text>)}
    </g>
  );
  const arrow = (d: string, dash?: boolean, color = '#6B7280') => <path d={d} fill="none" stroke={color} strokeWidth={1.8} markerEnd="url(#bd-ah)" strokeDasharray={dash ? '5 4' : undefined} />;
  return (
    <div className={styles.blockWrap}>
      <svg viewBox="0 0 1010 330" className={styles.block} role="img" aria-label="Block diagram: people use portals and the mobile app, which reach the gateways, then the services, which use live data stores and exchange events over Kafka; a nightly ETL fills the BI warehouse read by Looker; all inside Google Cloud on Kubernetes.">
        <defs><marker id="bd-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#6B7280" /></marker></defs>
        {/* cloud boundary */}
        <rect x={150} y={8} width={700} height={314} rx={14} fill="#F8FAFC" stroke="#94A3B8" strokeWidth={1.4} strokeDasharray="6 5" />
        <text x={166} y={30} fontSize={12} fontWeight={800} fill="#475569">Google Cloud (asia-south1) · Kubernetes (GKE)</text>

        {box(8, 110, 124, 100, '#FDF1E0', '#B86E0B', 'People', ['4 web portals', 'mobile app', '(learners, admins,', 'creators)'])}
        {box(168, 110, 124, 100, '#F0F1F4', '#4E5562', 'Gateways', ['Nginx', 'UI Proxy (/apis)', 'Kong (/api)', 'Keycloak (login)'])}

        <rect x={318} y={44} width={214} height={180} rx={10} fill="#FFFFFF" stroke="#2C3340" strokeWidth={1.6} />
        <text x={425} y={66} textAnchor="middle" fontSize={13.5} fontWeight={800} fill="#2C3340">Services</text>
        {[['iGOT services', 'registration, karma, AI …', '#1B4CA1', '#E8EEF9'], ['Sunbird Knowlg', 'content, search, taxonomy', '#0F7A5E', '#E6F4EF'], ['Sunbird Lern', 'users, courses, certificates', '#B45309', '#FDF3E7']].map(([t, sub, c, f], i) => (
          <g key={t}>
            <rect x={330} y={78 + i * 47} width={190} height={40} rx={7} fill={f} stroke={c} strokeWidth={1.3} />
            <text x={425} y={95 + i * 47} textAnchor="middle" fontSize={12.5} fontWeight={800} fill={c}>{t}</text>
            <text x={425} y={110 + i * 47} textAnchor="middle" fontSize={10.5} fill="#4E5562">{sub}</text>
          </g>
        ))}

        {box(560, 44, 130, 180, '#EEF0F4', '#5B6472', 'Live stores', ['Cassandra', 'Elasticsearch', 'Postgres', 'Redis', 'Neo4j', 'GCS (files)'])}

        <rect x={318} y={250} width={372} height={50} rx={10} fill="#F3ECF8" stroke="#7B3FA0" strokeWidth={1.6} />
        <text x={504} y={271} textAnchor="middle" fontSize={13.5} fontWeight={800} fill="#7B3FA0">Kafka event backbone</text>
        <text x={504} y={288} textAnchor="middle" fontSize={11} fill="#4E5562">services publish events; others react asynchronously</text>

        {box(715, 44, 120, 84, '#E6F4F7', '#0E7490', 'Nightly ETL', ['cb-core-data', 'Spark / DuckDB'])}
        {box(715, 150, 120, 74, '#E6F4F7', '#0E7490', 'BI warehouse', ['Postgres', '+ BigQuery mirror'])}

        {box(872, 44, 130, 84, '#FDF6EA', '#9A6B1F', 'External', ['partner LMSs', 'Gemini / Vertex AI', 'email / SMS'], true)}
        {box(872, 150, 130, 74, '#FDF6EA', '#9A6B1F', 'Looker', ['BI dashboards'], true)}

        {arrow('M132,160 L166,160')}
        {arrow('M292,160 L316,160')}
        {arrow('M532,134 L558,134')}
        {arrow('M425,224 L425,248')}
        {arrow('M470,248 L470,226')}
        {arrow('M690,86 L713,86')}
        {arrow('M775,128 L775,148')}
        {arrow('M835,187 L870,187')}
        {arrow('M425,44 L425,18 L937,18 L937,42', true)}
        <text x={680} y={14} textAnchor="middle" fontSize={10.5} fill="#6B7280">some services call external systems</text>
      </svg>
    </div>
  );
}

/** Platform Overview: the bird's-eye high-level design of the whole platform. */
export function PlatformOverviewPage() {
  return (
    <div className={styles.page}>
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Platform Overview' }]} />

      <header className={styles.hero}>
        <div className={styles.kicker}>High-level design · bird's-eye view</div>
        <h1 className={styles.title}>iGOT Karmayogi platform architecture</h1>
        <p className={styles.lede}>People use iGOT through <b>four web portals and a mobile app</b>. Every request from them enters through a <b>gateway layer with two entry points</b>: browser calls under <code>/apis</code> go to the <b>UI Proxy</b>, which holds the user's login session, and API calls under <code>/api</code> go to <b>Kong</b>, the API gateway that routes each URL to the right internal service. Behind the gateways sit <b>iGOT's own services</b> (built by Karmayogi Bharat) next to two open-source <b>Sunbird</b> building blocks, <b>Knowlg</b> (content and search) and <b>Lern</b> (users, courses, certificates). iGOT forked the Sunbird blocks and customised them where needed.</p>
        <p className={styles.lede}>The services keep their data in several stores, each chosen for one job. They notify each other through <b>Kafka</b> events instead of calling each other directly. Every night an analytics pipeline copies the data into a <b>BI warehouse</b> for reporting. All of it runs on Kubernetes in Google Cloud. The block diagram below shows this in one picture.</p>
        <div className={styles.chips}>
          <span className={styles.chip}>Scope: the whole platform, including Sunbird Knowlg and Lern</span>
          <span className={styles.chip} title="APIs, use cases and data models are documented per feature">Structure only. APIs, use cases and data models are in each feature's tabs</span>
          <span className={styles.chip}>◌ = known from how other services call it; source not reviewed</span>
          <a className={styles.chip} href="#/glossary">New to the terms? Open the glossary →</a>
        </div>
      </header>

      <section id="glance" className={styles.section}>
        <h2 className={styles.h2}>The platform at a glance</h2>
        <p className={styles.h2sub}>A simplified block view of the paragraphs above. The interactive diagram after it opens each block into its individual components.</p>
        <BlockDiagram />
      </section>

      <section id="layers" className={styles.section}>
        <h2 className={styles.h2}>The platform in four layers</h2>
        <p className={styles.h2sub}>Read left to right the way a request travels: people → gateways → services → data. iGOT services and the two Sunbird building blocks, <b>Knowlg</b> and <b>Lern</b>, sit <b>side by side</b> in the services layer: Kong routes to any of them directly, and iGOT calls into the Sunbird blocks sideways. <b>Click a layer</b> to focus it — unrelated layers slim down to bars and the connections to its neighbours flow across the gaps. <b>Click a component</b> to see what it does, how traffic reaches it and everything it talks to. Click the focused layer again (or Reset) to go back.</p>
        <LayerStage />
        <div className={styles.infra}><b>Runs on</b> Kubernetes (GKE) · Google Cloud asia-south1 &nbsp;·&nbsp; <b>defined by</b> <code>sunbird-devops</code> (Ansible · Helm · Kong route map) &nbsp;·&nbsp; <b>built &amp; deployed by</b> Jenkins CI/CD ◌</div>
      </section>

      <section id="flows" className={styles.section}>
        <h2 className={styles.h2}>Four example flows across the layers</h2>
        <p className={styles.h2sub}>These four are <b>examples</b>, not a complete list. They were chosen because together they touch every layer: learning, publishing content, joining the platform and reporting. Every feature has its own flows, documented service by service on its <b>HLD</b> tab. The coloured tags show which layer each step happens in.</p>
        <div className={styles.flows}>
          <div className={styles.flow}><h3>Learn <small>a Karmayogi (civil servant) takes a course</small></h3><ol>
            <li><Rg k="Portals" /><Rg k="Gateway" /> The learner opens the web portal or the mobile app, and each request arrives at Nginx. Calls from the <b>web portal</b> use <code>/apis</code> and go to the UI Proxy, which checks the login session and forwards the call to Kong (a few routes go straight to iGOT services). Calls from the <b>mobile app</b> use <code>/api</code> and go directly to Kong with the user's Keycloak token. Kong looks up which internal service owns the URL and forwards the call there.</li>
            <li><Rg k="Knowlg" /><Rg k="Lern" /> To <b>find</b> a course, Kong sends the search to Knowlg's search-service, which searches the Elasticsearch index. To <b>enrol</b> and record progress, it sends the call to Lern's course-service, which manages course batches and enrolments.</li>
            <li><Rg k="Data" /> Enrolment and progress are saved in Cassandra. When the learner finishes, course-service publishes a "course completed" event on Kafka.</li>
            <li><Rg k="iGOT" /><Rg k="Lern" /> Services that listen for that event react independently: karma points (iGOT's reward points) are credited and a certificate is generated. No service has to call the others directly.</li>
            <li><Rg k="iGOT" /><Rg k="Data" /> That night the analytics pipeline (cb-core-data) picks up the completion and refreshes the leaderboards and the BI warehouse.</li></ol></div>
          <div className={styles.flow}><h3>Create &amp; publish <small>new content reaches learners</small></h3><ol>
            <li><Rg k="Portals" /><Rg k="Gateway" /> A content creator builds a course in the creation portal. Its calls go through the same gateway layer.</li>
            <li><Rg k="Knowlg" /> knowledge-platform's content-service stores the draft and moves it through <b>Draft → Review → Live</b> as reviewers and publishers approve it.</li>
            <li><Rg k="Data" /> On publish, content-service does not do the heavy work itself. It puts a publish request on Kafka.</li>
            <li><Rg k="Knowlg" /> Flink streaming jobs (knowledge-platform-jobs) pick up the request, package the content and index it for search.</li>
            <li><Rg k="Data" /> Elasticsearch (search index), Neo4j (content structure graph) and GCS (files) are updated, and the course becomes searchable by learners.</li></ol></div>
          <div className={styles.flow}><h3>Onboard <small>a user or a department joins</small></h3><ol>
            <li><Rg k="Portals" /> A person signs up through a public registration link, an MDO admin (from a ministry, department or organisation) adds them in the admin portal, or many users are bulk-uploaded from a CSV file.</li>
            <li><Rg k="Gateway" /> Keycloak, the platform's single login and identity provider, holds the user's credentials.</li>
            <li><Rg k="iGOT" /> sunbird-cb-ext coordinates the steps. Where approval is needed (for example a new organisation or email domain), sunbird-cb-workflow holds the request until an admin approves it.</li>
            <li><Rg k="Lern" /> Lern's sunbird-lms-service creates the user account and links it to the organisation.</li>
            <li><Rg k="iGOT" /><Rg k="Data" /> notification-service sends the welcome email, and the user appears in the directory (stored in Cassandra and indexed in Elasticsearch).</li></ol></div>
          <div className={styles.flow}><h3>Measure <small>the platform reports on itself</small></h3><ol>
            <li><Rg k="iGOT" /><Rg k="Data" /> <b>Stage 0, Extract.</b> Every night iGOT's analytics pipeline, cb-core-data, copies a snapshot of the live stores (Cassandra, Elasticsearch, Postgres and others) to files. Later stages work from that snapshot and never touch the live databases.</li>
            <li><Rg k="iGOT" /> <b>Stage 1, Prejoin.</b> The raw tables are joined once into shared, ready-to-use tables such as user + organisation + enrolment. <b>Stage 2</b> is about 47 independent jobs. Each builds one report, warehouse table or cache from those shared tables, so they can run in parallel and one failure doesn't stop the rest. <a href="#/etl-analytics">See ETL Analytics →</a></li>
            <li><Rg k="Data" /> Results load into the Postgres BI warehouse and are mirrored to BigQuery, which the Looker dashboards (outside the platform) read.</li>
            <li><Rg k="Data" /> Some results go back into the live stores: dashboard counters in Redis, and karma points and leaderboards in Cassandra.</li>
            <li><Rg k="Portals" /> The portals and admin screens read those values, so learners and admins see up-to-date figures the next morning.</li></ol></div>
        </div>
      </section>

      <section id="architects" className={styles.section}>
        <h2 className={styles.h2}>For architects</h2>
        <p className={styles.h2sub}>Component responsibilities at a glance, where the code lives, and where this page's certainty ends. Documentation source: <a href="https://github.com/KB-iGOT/igot-docs">github.com/KB-iGOT/igot-docs</a>.</p>
        <details className={styles.arch} open>
          <summary>Component responsibilities by layer</summary>
          <div className={styles.archBody}>
            <p className={styles.tableKey}><b>How to read the names:</b> <code>monospace</code> means an actual repository or deployable service name (for example <code>sunbird-cb-uiproxy</code>); plain text means a third-party product (Kong, Keycloak) or a family of several services described together (Discussion family, AI services). The colour has no other meaning. Rows are grouped by layer.</p>
            <table className={styles.table}>
              <thead><tr><th>Component</th><th>Layer</th><th>Owns</th><th>Primary stores</th><th>Repo</th></tr></thead>
              {LAYER_ORDER.map((L) => (
                <tbody key={L}>
                  <tr className={styles.layerRow}><th colSpan={5}>{LAYER_TITLES[L]}</th></tr>
                  {COMPONENTS.filter((c) => c[1] === L).map(([name, layer, owns, stores, repo], i) => (
                    <tr key={i}><td>{name}</td><td>{layer}</td><td>{owns}</td><td>{stores}</td><td className={styles.repoCell}>{repo}</td></tr>
                  ))}
                </tbody>
              ))}
            </table>
            <div className={styles.note}><b>What the ◌ marker means.</b> Most components on this page were documented by reading their source code. A few were not, because their code was not available while these docs were written: <code>assessment-service</code>, the certificate / registry services, Druid, whichever service writes to MongoDB, Jenkins, the CDN, and the email / SMS providers. We know these only from the <i>outside</i>: how other services call them (API contracts), the gateway routes that point at them, and deployment configuration. So their role here is reliable, but anything about how they work internally is unconfirmed. <b>For maintainers:</b> keep the ◌ until someone reviews that component's source code, then update its description and remove the marker.</div>
          </div>
        </details>
      </section>
    </div>
  );
}
