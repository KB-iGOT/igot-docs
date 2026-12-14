import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { Icon } from '../components/ui/Icon';
import { allFeatureListings } from '../lib/catalog';
import styles from './AllFeaturesPage.module.css';

const GROUPS = ['All', ...Array.from(new Set(allFeatureListings.map((f) => f.group)))];

/** Every documented feature on one page, A–Z, whichever hub it belongs to (Blended Program, the
 *  assessments and Multilingual live under Learning Hub, not the Features hub). Filter by name or hub. */
export function AllFeaturesPage() {
  const [q, setQ] = useState('');
  const [group, setGroup] = useState('All');
  const shown = useMemo(() => {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return allFeatureListings.filter((f) =>
      (group === 'All' || f.group === group) &&
      words.every((w) => `${f.title} ${f.where} ${f.description}`.toLowerCase().includes(w)));
  }, [q, group]);

  return (
    <div className={styles.page}>
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'All features' }]} />
      <h1 className={styles.h1}>All features (A–Z)</h1>
      <p className={styles.lead}>
        Every documented feature in one list, whichever hub it belongs to. The navigation groups features by hub:
        learning features such as courses, programs (including Blended Program), assessments and Multilingual sit under <b>Learning Hub</b>; platform-wide
        capabilities such as Registration and Karma points sit under <b>Features</b>. The tag on each row shows where to find it.
      </p>
      <div className={styles.controls}>
        <label className={styles.filter}>
          <Icon name="search" size={15} strokeWidth={2} />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter features…" aria-label="Filter features" />
        </label>
        <div className={styles.chips} role="group" aria-label="Filter by hub">
          {GROUPS.map((g) => (
            <button key={g} type="button" className={`${styles.chip} ${g === group ? styles.on : ''}`} aria-pressed={g === group} onClick={() => setGroup(g)}>{g}</button>
          ))}
        </div>
        <span className={styles.count}>{shown.length} of {allFeatureListings.length}</span>
      </div>
      <ul className={styles.list}>
        {shown.map((f) => (
          <li key={f.id}>
            <Link to={f.to} className={styles.row}>
              <span className={styles.txt}>
                <b>{f.title}</b>
                <span>{f.description}</span>
              </span>
              <span className={styles.where}>{f.where}</span>
              <span className={styles.docs}><Icon name="doc" size={14} />{f.documents}</span>
            </Link>
          </li>
        ))}
        {!shown.length && <li className={styles.none}>No feature matches “{q}”.</li>}
      </ul>
    </div>
  );
}
