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
  // A parent name that was already typed is never silently reinterpreted (father <-> mother).
  function chooseTradition(t: MemorialInput['tradition']) {
    setTradition(t);
    if (parentName.trim() !== '') setRelationTouched(true);
    else if (!relationTouched) setRelation(TRADITIONS[t].defaultParent);
  }
  function chooseRelation(r: MemorialInput['relation']) {
    setRelationTouched(true);
    setRelation(r);
  }
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [errors, setErrors] = useState<{ field: string; message: string }[]>([]);

  const err = (f: string) => errors.find((e) => e.field === f)?.message;

  const current: MemorialInput = {
    name, familyName, includeFamilyInLetters: includeFamily, gender, parentName, relation,
    includeParentInLetters: includeParent, tradition,
  };
  const preview = nameLetters(current);

  const advancedChanged =
    familyName.trim() !== '' || includeFamily || includeParent || relation !== TRADITIONS[tradition].defaultParent;
  const advancedErr = !!err('familyName');
  const parentLabel = relation === 'father' ? 'שם האב' : 'שם האם';
  const showPreview = name.trim() !== '' && preview !== null && preview.length > 0;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const found = validateInput(current);
    setErrors(found);
    if (found.some((f) => f.field === 'familyName')) setAdvancedOpen(true);
    if (found.length === 0) onSubmit(current);
  }

  return (
    <form onSubmit={submit} noValidate className="form">
      <fieldset className="segmented">
        <legend>נוסח</legend>
        <label><input type="radio" name="tradition" checked={tradition === 'ashkenaz'}
          onChange={() => chooseTradition('ashkenaz')} /><span>אשכנז</span></label>
        <label><input type="radio" name="tradition" checked={tradition === 'sephardi'}
          onChange={() => chooseTradition('sephardi')} /><span>עדות המזרח</span></label>
      </fieldset>

      <label>
        שם הנפטר/ת
        <input value={name} onChange={(e) => setName(e.target.value)} lang="he" dir="rtl"
          autoComplete="off" aria-invalid={!!err('name')} aria-describedby="name-err" />
      </label>
      {err('name') && <p id="name-err" className="error" role="alert">{err('name')}</p>}

      <fieldset className="segmented">
        <legend>מין</legend>
        <label><input type="radio" name="gender" checked={gender === 'male'}
          onChange={() => setGender('male')} /><span>נפטר</span></label>
        <label><input type="radio" name="gender" checked={gender === 'female'}
          onChange={() => setGender('female')} /><span>נפטרת</span></label>
      </fieldset>

      <label>
        {parentLabel} (לא חובה)
        <input value={parentName} onChange={(e) => setParentName(e.target.value)} lang="he" dir="rtl"
          autoComplete="off" aria-invalid={!!err('parentName')} aria-describedby="parent-err" />
      </label>
      {err('parentName') && <p id="parent-err" className="error" role="alert">{err('parentName')}</p>}

      <details className="advanced" open={advancedOpen || advancedErr}
        onToggle={(e) => setAdvancedOpen((e.currentTarget as HTMLDetailsElement).open)}>
        <summary>
          אפשרויות נוספות
          {advancedChanged && <span className="badge"> · שונו</span>}
        </summary>
        <label>
          שם משפחה (לא חובה)
          <input value={familyName} onChange={(e) => setFamilyName(e.target.value)} lang="he" dir="rtl"
            autoComplete="off" aria-invalid={!!err('familyName')} aria-describedby="family-err" />
        </label>
        {err('familyName') && <p id="family-err" className="error" role="alert">{err('familyName')}</p>}

        <fieldset className="segmented">
          <legend>שם ההורה שהוזן</legend>
          <label><input type="radio" name="relation" checked={relation === 'father'}
            onChange={() => chooseRelation('father')} /><span>שם האב</span></label>
          <label><input type="radio" name="relation" checked={relation === 'mother'}
            onChange={() => chooseRelation('mother')} /><span>שם האם</span></label>
        </fieldset>

        <label className="inline">
          <input type="checkbox" checked={includeFamily} onChange={(e) => setIncludeFamily(e.target.checked)} />
          לכלול את שם המשפחה באותיות תהילים קי״ט
        </label>
        <label className="inline">
          <input type="checkbox" checked={includeParent} onChange={(e) => setIncludeParent(e.target.checked)} />
          לכלול את שם ההורה באותיות תהילים קי״ט
        </label>
      </details>

      {showPreview && (
        <div className="preview" aria-live="polite">
          <strong>אותיות תהילים קי״ט:</strong> <span className="letters">{preview!.join(' ')}</span>
          <p className="help">בן/בת בין השם להורה נוסף אוטומטית ואינו נכלל באותיות.</p>
        </div>
      )}

      <button type="submit" className="primary">הצגת סדר האזכרה</button>
    </form>
  );
}
