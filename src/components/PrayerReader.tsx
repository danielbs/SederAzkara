import { useEffect, useRef, useState } from 'react';
import type { HazkaraDocument } from '../types';
import { hebrewNumeral } from '../utils/hebrew';
import FontSizeControls from './FontSizeControls';

interface Props {
  doc: HazkaraDocument;
  fontSize: number;
  onFontSize: (n: number) => void;
  onBack: () => void;
  onSources: () => void;
}

export default function PrayerReader({ doc, fontSize, onFontSize, onBack, onSources }: Props) {
  const [wakeOn, setWakeOn] = useState(false);
  const lock = useRef<WakeLockSentinel | null>(null);
  const supported = typeof navigator !== 'undefined' && 'wakeLock' in navigator;

  useEffect(() => {
    if (!wakeOn) return;
    let cancelled = false;
    const acquire = async () => {
      try {
        const s = await navigator.wakeLock.request('screen');
        if (cancelled) void s.release(); else lock.current = s;
      } catch { setWakeOn(false); }
    };
    void acquire();
    // The browser releases the lock when the tab is hidden; request it again on return.
    const onVisible = () => { if (document.visibilityState === 'visible') void acquire(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisible);
      void lock.current?.release();
      lock.current = null;
    };
  }, [wakeOn]);

  return (
    <div className="reader" style={{ fontSize }}>
      <div className="toolbar">
        <button type="button" onClick={onBack}>חזרה</button>
        <FontSizeControls size={fontSize} onChange={onFontSize} />
        {supported && (
          <label className="inline wake">
            <input type="checkbox" checked={wakeOn} onChange={(e) => setWakeOn(e.target.checked)} />
            השארת המסך דלוק
          </label>
        )}
      </div>

      <header>
        <h1>{doc.title}</h1>
        <p className="memorial">לעילוי נשמת <strong>{doc.displayName}</strong></p>
        <p className="tradition">נוסח: {doc.traditionLabel}</p>
        {doc.notice && <p className="notice">שימו לב: סדר הקריאה טרם אומת. {doc.notice}</p>}
      </header>

      <nav aria-label="תוכן עניינים">
        <h2>תוכן</h2>
        <ol>
          {doc.sections.map((s) => (
            <li key={s.id}><a href={`#${s.id}`} onClick={(e) => {
              e.preventDefault();
              document.getElementById(s.id)?.scrollIntoView({ block: 'start' });
            }}>{s.heading}</a></li>
          ))}
        </ol>
      </nav>

      {doc.sections.map((s) => (
        <section key={s.id} id={s.id}>
          <h2>{s.heading}</h2>
          {s.instruction && <p className="instruction">{s.instruction}</p>}
          {s.kind === 'prayer' && s.notes?.map((n, i) => <p key={i} className="instruction">{n}</p>)}
          {s.kind === 'prayer'
            ? s.paragraphs.map((p, i) => <p key={i} className="prayer" lang="he">{p}</p>)
            : <p className="verses" lang="he">
                {s.verses.map((v) => (
                  <span key={v.n}><b className="vn">{hebrewNumeral(v.n)}</b> {v.text} </span>
                ))}
              </p>}
        </section>
      ))}

      <button type="button" className="primary" onClick={onBack}>חזרה למסך הראשי</button>
      <button type="button" className="linklike" onClick={onSources}>מקורות ורישיונות</button>
    </div>
  );
}
