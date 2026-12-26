import { useEffect, useRef } from 'react';
import { primary } from '../ui';

export interface FilterOption { key: string; label: string; count: number; on: boolean }

/** Bảng chọn trượt từ dưới lên của một bộ lọc. count là số bài sẽ ra khi chọn dòng đó. */
export function FilterSheet({ title, hint, options, total, onPick, onClose }: {
  title: string; hint: string; options: FilterOption[]; total: number; onPick: (key: string) => void; onClose: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const from = document.activeElement as HTMLElement | null;
    box.current?.focus();
    return () => from?.focus();
  }, []);
  return (
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-50 flex items-end bg-ink/50" onClick={onClose} onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <div ref={box} tabIndex={-1} className="mx-auto flex max-h-[85%] w-full max-w-md flex-col gap-3 rounded-t-3xl bg-bg p-5 pb-[max(20px,env(safe-area-inset-bottom))] outline-none" onClick={(e) => e.stopPropagation()}>
        <div>
          <h2 className="text-[19px] font-bold">{title}</h2>
          <p className="text-sm text-ink-3">{hint}</p>
        </div>
        <div className="flex flex-col gap-1.5 overflow-y-auto">
          {options.map((o) => (
            <button key={o.key} aria-pressed={o.on} disabled={!o.count && !o.on} onClick={() => onPick(o.key)}
              className={`flex min-h-12 shrink-0 items-center justify-between rounded-2xl border px-4 text-left font-semibold disabled:opacity-45 ${o.on ? 'border-work bg-work text-white' : 'border-line bg-surface'}`}>
              {o.label}<span className="text-sm font-normal">{o.count}</span>
            </button>
          ))}
        </div>
        <button className={primary + ' shrink-0'} onClick={onClose}>Xem {total} bài</button>
      </div>
    </div>
  );
}
