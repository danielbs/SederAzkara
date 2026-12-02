import { CODE_LICENSE, PRAYER_ATTRIBUTIONS, TEHILLIM, type AttributionEntry } from '../data/attribution';

function Entry({ e }: { e: AttributionEntry }) {
  return (
    <article className="source">
      <h3>{e.title}</h3>
      <p>מקור: {e.source}</p>
      {e.attribution && <p>ייחוס: {e.attribution}</p>}
      <p>
        רישיון:{' '}
        {e.licenseUrl ? <a href={e.licenseUrl} target="_blank" rel="noopener noreferrer">{e.license}</a> : e.license}
      </p>
      <ul className="links">
        {e.links.map((l) => (
          <li key={l.url}><a href={l.url} target="_blank" rel="noopener noreferrer" dir="ltr">{l.label}</a></li>
        ))}
      </ul>
      <p>שינויים שבוצעו:</p>
      <ul>{e.modifications.map((m) => <li key={m}>{m}</li>)}</ul>
    </article>
  );
}

const wikisource = PRAYER_ATTRIBUTIONS.filter((p) => p.license === 'CC BY-SA 4.0');
const other = PRAYER_ATTRIBUTIONS.filter((p) => p.license !== 'CC BY-SA 4.0');

export default function Sources({ onBack }: { onBack: () => void }) {
  return (
    <div className="sources">
      <button type="button" onClick={onBack}>חזרה</button>
      <h1>מקורות ורישיונות</h1>
      <p className="help">מידע זה נשמר באפליקציה ופועל גם ללא חיבור לאינטרנט. הקישורים נפתחים רק כשלוחצים עליהם.</p>

      <section>
        <h2>{CODE_LICENSE.title} — רישיון MIT</h2>
        <p>{CODE_LICENSE.note}</p>
        <p><a href={CODE_LICENSE.licenseUrl} target="_blank" rel="noopener noreferrer">{CODE_LICENSE.license}</a></p>
      </section>

      <section>
        <h2>מאגר התהילים — רשות הציבור</h2>
        <Entry e={TEHILLIM} />
      </section>

      <section>
        <h2>תפילות שמקורן בוויקיטקסט — CC BY-SA 4.0</h2>
        <p>
          הטקסטים הבאים מתפרסמים ברישיון CC BY-SA 4.0 (ייחוס ושיתוף זהה). קובצי הנתונים שלהם נשארים תחת אותו רישיון,
          גם אם יועתקו או ישונו. רישיון MIT חל על הקוד בלבד.
        </p>
        {wikisource.map((e) => <Entry key={e.id} e={e} />)}
      </section>

      <section>
        <h2>תפילות ממקורות אחרים</h2>
        {other.map((e) => <Entry key={e.id} e={e} />)}
      </section>

      <p className="help">
        סדר הקריאה והנוסחים טרם אושרו סופית על ידי בעל סמכות הלכתית. ראו את הערת "טרם אומת" במסך הקריאה.
      </p>
      <button type="button" className="primary" onClick={onBack}>חזרה</button>
    </div>
  );
}
