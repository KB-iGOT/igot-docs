import { Link } from 'react-router-dom';
import { Icon, type IconName } from '../components/ui/Icon';
import { HeroArt } from './HeroArt';
import { stats } from '../lib/catalog';
import { TELEMETRY_URL } from '../lib/links';
import styles from './HomePage.module.css';

const STATS: { value: number; label: string; icon: IconName }[] = [
  { value: stats.hubs, label: 'Platform Hubs', icon: 'layers' },
  { value: stats.features, label: 'Features', icon: 'doc' },
  { value: stats.documents, label: 'Documents', icon: 'guide' },
  { value: stats.diagrams, label: 'Diagrams', icon: 'tree' },
];

export function SectionHead({ title, sub, to, more }: { title: string; sub: string; to?: string; more?: string }) {
  return (
    <div className={styles.secHead}>
      <div>
        <h2 className={styles.h2}>{title}</h2>
        <p className={styles.sub}>{sub}</p>
      </div>
      {to && <Link to={to} className={styles.more}>{more} <Icon name="arrowRight" size={15} strokeWidth={2.2} /></Link>}
    </div>
  );
}

/** What iGOT Karmayogi is, why it exists, the idea behind it and how it came about. */
const ABOUT: { title: string; icon: IconName; body: React.ReactNode }[] = [
  { title: 'What it is', icon: 'learning', body: <><b>iGOT Karmayogi</b> (Integrated Government Online Training) is India's national online learning platform for civil servants. Officials in ministries, departments and organisations can find courses, programs and assessments there, learn at their own pace, earn certificates, and build the competencies their roles need.</> },
  { title: 'Why it exists', icon: 'competency', body: <>Government roles keep changing, and classroom training alone cannot reach millions of officials or keep pace with those changes. The platform makes continuous, anytime-anywhere learning possible at national scale. It also gives each department the tools to plan, assign and track its staff's training.</> },
  { title: 'Philosophy', icon: 'users', body: <>Mission Karmayogi moves capacity building from <b>rule-based to role-based</b>. Each role is described by its activities and the behavioural, functional and domain competencies they need (the <b>FRAC</b> framework). Learning is mapped to those competencies, and is meant to be self-driven and lifelong. A <i>karmayogi</i> is someone who performs their duty with dedication.</> },
  { title: 'History', icon: 'event', body: <>In September 2020 the Union Cabinet approved <b>Mission Karmayogi</b>, the National Programme for Civil Services Capacity Building (NPCSCB). <b>Karmayogi Bharat</b>, a Special Purpose Vehicle (SPV), was set up to own and run the iGOT Karmayogi platform. The platform is built on the open-source <b>Sunbird</b> building blocks, extended with iGOT's own services.</> },
];

/** Where each kind of reader should start: the questions they usually bring, and the pages that answer them. */
const PERSONAS: { who: string; icon: IconName; need: string; links: { label: string; to: string; ext?: boolean }[] }[] = [
  { who: 'New to iGOT', icon: 'book', need: 'What is on the platform and how does it fit together?', links: [
    { label: 'Platform Overview', to: '/platform-overview' },
    { label: 'Glossary of terms', to: '/glossary' },
    { label: 'All features A–Z', to: '/features' },
  ] },
  { who: 'Architect / engineer', icon: 'tree', need: 'Which services, stores and flows are involved, and how is it deployed?', links: [
    { label: 'System Architecture', to: '/system-architecture' },
    { label: 'API Documentation', to: '/api-docs' },
    { label: 'Platform Overview: components', to: '/platform-overview' },
  ] },
  { who: 'Product / feature owner', icon: 'doc', need: 'What does a feature do, what are its requirements and how is it designed?', links: [
    { label: 'All features A–Z', to: '/features' },
    { label: 'Learning Hub', to: '/hubs/learning' },
    { label: 'Features hub', to: '/hubs/features' },
  ] },
  { who: 'Operations / data', icon: 'layers', need: 'How is the platform monitored, and how does reporting data flow?', links: [
    { label: 'Monitoring', to: '/monitoring' },
    { label: 'ETL Analytics', to: '/etl-analytics' },
    { label: 'Telemetry (SharePoint)', to: TELEMETRY_URL, ext: true },
  ] },
];

/** Every section of the documentation, as compact tiles (the sidebar holds the full tree). */
const SECTIONS: { label: string; desc: string; icon: IconName; to: string; ext?: boolean }[] = [
  { label: 'Platform Overview', desc: 'One-page picture of portals, gateways, services and data', icon: 'layers', to: '/platform-overview' },
  { label: 'System Architecture', desc: 'Components, request path, deployment, security', icon: 'tree', to: '/system-architecture' },
  { label: 'Platform Hubs', desc: 'Learning, Discussion and Event hubs', icon: 'box', to: '/hubs' },
  { label: 'All features A–Z', desc: 'Every documented feature, whichever hub it sits in', icon: 'grid', to: '/features' },
  { label: 'API Documentation', desc: 'Gateway routes, contracts and examples', icon: 'guide', to: '/api-docs' },
  { label: 'ETL Analytics', desc: 'The nightly reporting pipeline and warehouse', icon: 'layers', to: '/etl-analytics' },
  { label: 'Monitoring', desc: 'Health, alerting and operational monitoring', icon: 'search', to: '/monitoring' },
  { label: 'Glossary', desc: 'Plain-language meaning of the terms used here', icon: 'book', to: '/glossary' },
];

/** Start page: what iGOT Karmayogi is, where each kind of reader should start, then every section of the docs. */
export function HomePage() {
  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div>
          <span className={styles.pill}>Platform Documentation</span>
          <h1 className={styles.title}>iGOT Karmayogi</h1>
          <p className={styles.lead}>How India's national learning platform for civil servants works: its features, architecture, APIs and operations.</p>
          <ul className={styles.stats}>
            {STATS.map((s) => (
              <li key={s.label} className={styles.stat}>
                <Icon name={s.icon} size={22} />
                <div><b>{s.value}</b><span>{s.label}</span></div>
              </li>
            ))}
          </ul>
        </div>
        <HeroArt className={styles.art} />
      </section>

      <section className={styles.section}>
        <SectionHead title="About iGOT Karmayogi" sub="The background you need before reading the technical pages." />
        <div className={styles.about}>
          {ABOUT.map((a) => (
            <article key={a.title} className={styles.aboutCard}>
              <h3><span className={styles.overviewIc}><Icon name={a.icon} size={18} /></span>{a.title}</h3>
              <p>{a.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <SectionHead title="Where to start" sub="Pick the description closest to you. Each card lists the pages that answer the questions that reader usually brings." />
        <div className={styles.personas}>
          {PERSONAS.map((p) => (
            <article key={p.who} className={styles.persona}>
              <h3><Icon name={p.icon} size={18} />{p.who}</h3>
              <p>{p.need}</p>
              <ul>
                {p.links.map((l) => (
                  <li key={l.label}>
                    {l.ext
                      ? <a href={l.to} target="_blank" rel="noopener noreferrer">{l.label} <Icon name="external" size={12} strokeWidth={2.2} /></a>
                      : <Link to={l.to}>{l.label} <Icon name="arrowRight" size={13} strokeWidth={2.2} /></Link>}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <SectionHead title="Explore the documentation" sub="Every section at a glance. The sidebar shows the full tree, and search (Ctrl K) finds features, sections and terms." />
        <div className={styles.tiles}>
          {SECTIONS.map((s) => {
            const inner = (
              <>
                <span className={styles.overviewIc}><Icon name={s.icon} size={18} /></span>
                <span className={styles.overviewTxt}><b>{s.label}</b><span>{s.desc}</span></span>
              </>
            );
            return s.ext
              ? <a key={s.label} href={s.to} target="_blank" rel="noopener noreferrer" className={styles.overview}>{inner}</a>
              : <Link key={s.label} to={s.to} className={styles.overview}>{inner}</Link>;
          })}
        </div>
      </section>
    </div>
  );
}
