import { FONT_MAX, FONT_MIN } from '../utils/prefs';

interface Props { size: number; onChange: (n: number) => void }

export default function FontSizeControls({ size, onChange }: Props) {
  return (
    <div className="font-controls" role="group" aria-label="גודל גופן">
      <button type="button" onClick={() => onChange(Math.max(FONT_MIN, size - 2))}
        disabled={size <= FONT_MIN} aria-label="הקטנת גופן">א−</button>
      <button type="button" onClick={() => onChange(Math.min(FONT_MAX, size + 2))}
        disabled={size >= FONT_MAX} aria-label="הגדלת גופן">א+</button>
    </div>
  );
}
