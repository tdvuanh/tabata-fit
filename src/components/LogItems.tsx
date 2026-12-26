import { kgVi } from '../lib/kg';
import { amount, nameVi, type StrengthLog } from '../lib/plan';

/** Các bài đã làm trong một buổi. `records`: bài lên mức tạ nặng nhất từ trước tới giờ. */
export function LogItems({ log, records }: { log: StrengthLog; records?: Set<string> }) {
  return (
    <ul className="flex flex-col">
      {log.items.filter((i) => i.done.length).map((i) => {
        const kg = [...new Set(i.done.flatMap((d) => d.kg ?? []))].map(kgVi).join(' / ');
        return (
          <li key={i.slot} className="flex items-center justify-between gap-3 border-b border-surface-2 px-4 py-3 text-sm last:border-0">
            <span className="flex flex-col">
              <span className="font-semibold">{nameVi(i.slug)}</span>
              {records?.has(i.slug) && <span className="pop text-xs font-semibold text-work">Nặng nhất từ trước tới giờ</span>}
            </span>
            <span className="shrink-0 text-right text-ink-2">{amount(i.slug, i.done.map((d) => d.n).join(', '))}{kg && ` · ${kg} kg`}</span>
          </li>
        );
      })}
    </ul>
  );
}
