import { DOW, Icon } from '../../ui';

const arrow = 'flex size-11 items-center justify-center rounded-full text-ink-2 disabled:opacity-25';

/** Lịch một tháng, tô ngày có tập. */
export function MonthGrid({ month, days, count, onMove, first }: { month: Date; days: Set<number>; count: number; onMove: (by: 1 | -1) => void; first: Date }) {
  const now = new Date();
  const y = month.getFullYear(), m = month.getMonth();
  const current = y === now.getFullYear() && m === now.getMonth();
  const blanks = (month.getDay() + 6) % 7, length = new Date(y, m + 1, 0).getDate();
  return (
    <section className="flex shrink-0 flex-col gap-2 rounded-2xl bg-surface shadow-card p-3">
      <div className="flex items-center justify-between">
        <button className={arrow} aria-label="Tháng trước" disabled={month <= first} onClick={() => onMove(-1)}><Icon name="back" /></button>
        <h2 className="text-[15px] font-bold" aria-live="polite">Tháng {m + 1}/{y} <span className="font-normal text-ink-2">· {count} buổi</span></h2>
        <button className={arrow} aria-label="Tháng sau" disabled={current} onClick={() => onMove(1)}><Icon name="next" /></button>
      </div>
      <div className="grid grid-cols-7 justify-items-center gap-1 text-sm">
        {DOW.map((d) => <span key={d} className="text-xs font-semibold text-ink-3">{d}</span>)}
        {Array.from({ length: blanks }, (_, i) => <span key={`b${i}`} />)}
        {Array.from({ length }, (_, i) => i + 1).map((d) => (
          <span key={d} aria-label={days.has(d) ? `Ngày ${d}: đã tập` : undefined} role={days.has(d) ? 'img' : undefined}
            className={`flex size-9 items-center justify-center rounded-full ${days.has(d) ? 'bg-work font-bold text-white' : 'text-ink-3'} ${current && d === now.getDate() ? 'ring-2 ring-work ring-offset-1' : ''}`}>{d}</span>
        ))}
      </div>
    </section>
  );
}
