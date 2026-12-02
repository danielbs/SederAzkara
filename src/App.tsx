import { useEffect, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import NameForm from './components/NameForm';
import PrayerReader from './components/PrayerReader';
import Sources from './components/Sources';
import { TRADITIONS } from './data/minhagim';
import { PRAYERS } from './data/prayers';
import type { HazkaraDocument, MemorialInput, TehillimData } from './types';
import { generateHazkara } from './utils/generateHazkara';
import { loadFontSize, loadTradition, saveFontSize, saveTradition } from './utils/prefs';

export default function App() {
  const [doc, setDoc] = useState<HazkaraDocument | null>(null);
  const [fontSize, setFontSize] = useState(loadFontSize);
  const [loadError, setLoadError] = useState('');
  const [showSources, setShowSources] = useState(false);
  const { needRefresh: [needRefresh], updateServiceWorker } = useRegisterSW();

  useEffect(() => { saveFontSize(fontSize); }, [fontSize]);

  async function handleSubmit(input: MemorialInput) {
    try {
      // Loaded on demand so the form appears quickly; precached for offline use.
      const data = (await import('./data/tehillim.json')).default as TehillimData;
      saveTradition(input.tradition);
      setDoc(generateHazkara(input, data, TRADITIONS[input.tradition], PRAYERS));
      setLoadError('');
      window.scrollTo(0, 0);
    } catch {
      setLoadError('לא ניתן היה לטעון את נוסח התהילים. יש לבדוק את החיבור לאינטרנט ולנסות שוב.');
    }
  }

  return (
    <main>
      {needRefresh && (
        <div className="update" role="status">
          גרסה חדשה זמינה.{' '}
          <button type="button" onClick={() => void updateServiceWorker(true)}>עדכון</button>
        </div>
      )}
      {showSources ? (
        <Sources onBack={() => setShowSources(false)} />
      ) : doc ? (
        <PrayerReader doc={doc} fontSize={fontSize} onFontSize={setFontSize} onBack={() => setDoc(null)} onSources={() => setShowSources(true)} />
      ) : (
        <div className="home">
          <h1>סדר אזכרה אישי</h1>
          <p className="subtitle">לעילוי נשמת יקירינו</p>
          <NameForm initialTradition={loadTradition()} onSubmit={handleSubmit} />
          {loadError && <p className="error" role="alert">{loadError}</p>}
          <p className="beta">גרסת ניסיון – סדר התפילות והנוסחים עדיין בתהליך בדיקה. קיימים הבדלים בין מנהגי הקהילות.</p>
          <p className="privacy">השמות נשארים במכשיר שלך בלבד ואינם נשלחים או נשמרים.</p>
          <button type="button" className="linklike" onClick={() => setShowSources(true)}>מקורות ורישיונות</button>
        </div>
      )}
    </main>
  );
}
