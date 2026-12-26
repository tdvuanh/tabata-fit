import type { ReactNode } from 'react';
import { Icon, type IconName } from '../ui';

/** Một dòng bấm được trong thẻ: tên, giá trị bên phải hoặc ghi chú bên dưới. */
export function LinkRow({ href, label, value, hint, warn, icon }: { href: string; label: string; value?: ReactNode; hint?: string; warn?: boolean; icon?: IconName }) {
  return (
    <a href={href} className="flex min-h-13 items-center gap-3 border-b border-surface-2 px-4 py-2.5 last:border-0">
      {icon && <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-leaf text-work"><Icon name={icon} /></span>}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[15px] font-semibold">{label}</span>
        {hint && <span className={`text-[13px] ${warn ? 'text-prep' : 'text-ink-3'}`}>{hint}</span>}
      </span>
      {value && <span className="max-w-[60%] text-right text-sm text-ink-2">{value}</span>}
      <span className="shrink-0 text-ink-3"><Icon name="next" size={18} /></span>
    </a>
  );
}

export const listCard = 'flex shrink-0 flex-col overflow-hidden rounded-2xl bg-surface shadow-card';
