import { useState } from 'react';
import type { MemorialInput } from '../types';
import { TRADITIONS } from '../data/minhagim';
import { nameLetters, validateInput } from '../utils/generateHazkara';

interface Props {
  initialTradition: MemorialInput['tradition'];
  onSubmit: (input: MemorialInput) => void;
}

export default function NameForm({ initialTradition, onSubmit }: Props) {
  const [name, setName] = useState('');
  const [familyName, setFamilyName] = useState('');
  const [includeFamily, setIncludeFamily] = useState(false);
  const [gender, setGender] = useState<MemorialInput['gender']>('male');
  const [parentName, setParentName] = useState('');
  const [relation, setRelation] = useState<MemorialInput['relation']>(TRADITIONS[initialTradition].defaultParent);
  const [relationTouched, setRelationTouched] = useState(false);
  const [includeParent, setIncludeParent] = useState(false);
  const [tradition, setTradition] = useState(initialTradition);

  // The tradition pre-selects whose name is entered, until the user chooses explicitly.
  function chooseTradition(t: MemorialInput['tradition']) {
    setTradition(t);
    if (!relationTouched) setRelation(TRADITIONS[t].defaultParent);
  }
  function chooseRelation(r: MemorialInput['relation']) {
    setRelationTouched(true);
    setRelation(r);
  }
  const [errors, setErrors] = useState<{ field: string; message: string }[]>([]);

  const err = (f: string) => errors.find((e) => e.field === f)?.message;

  const current: MemorialInput = {
    name, familyName, includeFamilyInLetters: includeFamily, gender, parentName, relation,
    includeParentInLetters: includeParent, tradition,
  };
  const preview = nameLetters(current);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const input: MemorialInput = {
      name, familyName, includeFamilyInLetters: includeFamily, gender, parentName, relation, includeParentInLetters: includeParent, tradition,
    };
    const found = validateInput(input);
    setErrors(found);
    if (found.length === 0) onSubmit(input);
  }

  return (
    <form onSubmit={submit} noValidate className="form">
      <label>
        שם פרטי של הנפטר/ת
        <input value={name} onChange={(e) => setName(e.target.value)} lang="he" dir="rtl"
          autoComplete="off" aria-invalid={!!err('name')} aria-describedby="name-help name-err" />
      </label>
      <p id="name-help" className="help">אפשר להזין כמה שמות פרטיים, מופרדים ברווח.</p>
      {err('name') && <p id="name-err" className="error" role="alert">{err('name')}</p>}

      <label>
        שם משפחה (אופציונלי)
        <input value={familyName} onChange={(e) => setFamilyName(e.target.value)} lang="he" dir="rtl"
          autoComplete="off" aria-invalid={!!err('familyName')} />
      </label>
      {err('familyName') && <p className="error" role="alert">{err('familyName')}</p>}
      <label className="inline">
        <input type="checkbox" checked={includeFamily} onChange={(e) => setIncludeFamily(e.target.checked)} />
        לכלול את שם המשפחה באותיות תהילים קי״ט
      </label>

      <fieldset>
        <legend>מין</legend>
        <label className="inline"><input type="radio" name="gender" checked={gender === 'male'}
          onChange={() => setGender('male')} /> נפטר</label>
        <label className="inline"><input type="radio" name="gender" checked={gender === 'female'}
          onChange={() => setGender('female')} /> נפטרת</label>
      </fieldset>

      <label>
        שם ההורה (אופציונלי)
        <input value={parentName} onChange={(e) => setParentName(e.target.value)} lang="he" dir="rtl"
          autoComplete="off" aria-invalid={!!err('parentName')} />
      </label>
      {err('parentName') && <p className="error" role="alert">{err('parentName')}</p>}

      <fieldset>
        <legend>קרבה</legend>
        <label className="inline"><input type="radio" name="relation" checked={relation === 'father'}
          onChange={() => chooseRelation('father')} /> שם האב</label>
        <label className="inline"><input type="radio" name="relation" checked={relation === 'mother'}
          onChange={() => chooseRelation('mother')} /> שם האם</label>
      </fieldset>

      <label className="inline">
        <input type="checkbox" checked={includeParent} onChange={(e) => setIncludeParent(e.target.checked)} />
        לכלול את שם ההורה באותיות תהילים קי״ט
      </label>

      <div className="preview" aria-live="polite">
        <strong>האותיות לקריאה בתהילים קי״ט:</strong>{' '}
        {preview ? <span className="letters">{preview.join(' ')}</span> : <span>יש להזין שם תקין.</span>}
        <p className="help">המילה בן/בת בין השם להורה נוספת אוטומטית ואינה נכללת באותיות. אותיות סופיות נקראות כרגילות (ם=מ, ן=נ וכו׳).</p>
      </div>

      <fieldset>
        <legend>נוסח</legend>
        <label className="inline"><input type="radio" name="tradition" checked={tradition === 'ashkenaz'}
          onChange={() => chooseTradition('ashkenaz')} /> אשכנז</label>
        <label className="inline"><input type="radio" name="tradition" checked={tradition === 'sephardi'}
          onChange={() => chooseTradition('sephardi')} /> עדות המזרח</label>
      </fieldset>

      <button type="submit" className="primary">הצגת סדר האזכרה</button>
    </form>
  );
}
