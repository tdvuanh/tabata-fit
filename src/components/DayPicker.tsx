import { DOW } from '../ui';

/** Chọn các thứ trong tuần, 1 là thứ hai. */
export function DayPicker({ value, onChange }: { value: number[]; onChange: (days: number[]) => void }) {
  return (
    <div className="flex gap-1.5">
      {DOW.map((d, i) => {
        const n = i + 1, on = value.includes(n);
        return <button key={d} type="button" aria-pressed={on} onClick={() => onChange(on ? value.filter((x) => x !== n) : [...value, n].sort())}
          className={`h-11 flex-1 rounded-xl border border-line text-xs font-bold ${on ? 'bg-work text-white' : 'bg-surface text-ink-3'}`}>{d}</button>;
      })}
    </div>
  );
}
