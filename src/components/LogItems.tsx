import { amount, nameVi, type StrengthLog } from '../lib/plan';

/** Các bài đã làm trong một buổi. */
export function LogItems({ log }: { log: StrengthLog }) {
  return (
    <ul className="flex flex-col rounded-2xl border border-line bg-surface">
      {log.items.filter((i) => i.done.length).map((i) => {
        const kg = i.done.at(-1)!.kg;
        return (
          <li key={i.slot} className="flex justify-between gap-3 border-b border-surface-2 px-4 py-3 text-sm last:border-0">
            <span className="font-semibold">{nameVi(i.slug)}</span>
            <span className="shrink-0 text-ink-2">{amount(i.slug, i.done.map((d) => d.n).join(', '))}{kg ? ` · ${kg} kg` : ''}</span>
          </li>
        );
      })}
    </ul>
  );
}
