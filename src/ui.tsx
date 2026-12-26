import { useSyncExternalStore, type MouseEvent, type ReactNode } from 'react';

/* ---------- hash router: #/run/abc → ['run', 'abc'] ---------- */
const sub = (l: () => void) => (addEventListener('hashchange', l), () => removeEventListener('hashchange', l));
export function useRoute(): string[] {
  const h = useSyncExternalStore(sub, () => location.hash);
  return h.replace(/^#\/?/, '').split('/').filter(Boolean);
}
export const go = (path: string) => (location.hash = path);

/* ---------- icons (stroke, inherit color) ---------- */
const P = {
  home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  cal: 'M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18M8 3v4M16 3v4',
  layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',
  back: 'M15 18l-6-6 6-6',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  close: 'M6 6l12 12M18 6L6 18',
  plus: 'M12 5v14M5 12h14',
  edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
  sound: 'M11 5L6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13',
  mute: 'M11 5L6 9H3v6h3l5 4zM22 9l-6 6M16 9l6 6',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  dumbbell: 'M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11',
  body: 'M12 7a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM5 10h14M12 10v5M9 22v-6.5h6V22',
  timer: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l2.5 2M9.5 2h5',
  compass: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.5 8.5l-2 5-5 2 2-5z',
  next: 'M9 6l6 6-6 6',
  me: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  save: 'M12 3v12M7 10l5 5 5-5M4 20h16',
  share: 'M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2',
  phone: 'M7 2h10a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM11 18h2',
  book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M19 19v2H6',
};
export type IconName = keyof typeof P;
export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={P[name]} />
    </svg>
  );
}
export const Play = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" /></svg>
);

/* ---------- layout ---------- */
export function Screen({ children, nav, footer }: { children: ReactNode; nav?: 'home' | 'program' | 'explore' | 'me'; footer?: ReactNode }) {
  return (
    <div className="mx-auto flex h-full max-w-md flex-col">
      <main className="flex flex-1 flex-col gap-5 overflow-y-auto px-5 pt-[calc(env(safe-area-inset-top)+20px)] pb-6">{children}</main>
      {footer}
      {nav && <NavBar active={nav} />}
    </div>
  );
}

/** Thanh nút cố định dưới cùng, chừa vùng an toàn của iPhone. */
export function Footer({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`shrink-0 border-t border-line bg-bar px-5 pt-3.5 pb-[max(20px,env(safe-area-inset-bottom))] ${className}`}>{children}</div>;
}

function NavBar({ active }: { active: string }) {
  const items = [
    ['home', '#/', 'home', 'Hôm nay'],
    ['program', '#/program', 'cal', 'Giáo án'],
    ['explore', '#/explore', 'compass', 'Khám phá'],
    ['me', '#/me', 'me', 'Tôi'],
  ] as const;
  return (
    <nav aria-label="Điều hướng chính" className="grid shrink-0 grid-cols-4 border-t border-line bg-bar pb-[max(8px,calc(env(safe-area-inset-bottom)-16px))]">
      {items.map(([k, href, icon, label]) => (
        <a key={k} href={href} data-tour={`nav-${k}`} aria-current={active === k ? 'page' : undefined}
          className={`flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-semibold ${active === k ? 'text-work' : 'text-ink-3'}`}>
          <span className={active === k ? 'pop' : undefined}><Icon name={icon} size={22} /></span>{label}
        </a>
      ))}
    </nav>
  );
}

/** back: trang cha. prev: trang mở được từ nhiều chỗ thì quay về đúng chỗ vừa đứng. */
export function TopBar({ title, back, prev, right }: { title: string; back: string; prev?: boolean; right?: ReactNode }) {
  const goPrev = (e: MouseEvent) => { if (history.length > 1) { e.preventDefault(); history.back(); } };
  return (
    <div className="flex items-center justify-between">
      <a href={back} onClick={prev ? goPrev : undefined} aria-label="Quay lại" className="flex size-11 items-center justify-center rounded-full bg-surface shadow-card"><Icon name="back" /></a>
      <h1 className="text-[17px] font-bold">{title}</h1>
      <div className="flex min-w-11 justify-end">{right}</div>
    </div>
  );
}

/** display: thay chỗ hiện số, ví dụ bằng ô gõ được. children: hàng thêm bên dưới. */
export function Stepper({ label, value, onChange, step = 1, min = 0, max = 600, unit = '', dot, display, children }: {
  label: string; value: number; onChange: (v: number) => void; step?: number; min?: number; max?: number; unit?: string; dot: string; display?: ReactNode; children?: ReactNode;
}) {
  const btn = 'size-11 rounded-xl bg-surface-2 text-xl disabled:opacity-30';
  return (
    <div className="flex flex-col gap-1.5 rounded-2xl bg-surface shadow-card px-3 py-2.5">
      <span className="flex items-center gap-1.5 text-xs text-ink-3"><span className="size-2 rounded-full" style={{ background: dot }} />{label}</span>
      <div className="flex items-center justify-between">
        <button type="button" className={btn} aria-label={`Giảm ${label}`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - step))}>−</button>
        {display ?? <span className="tracking-tight text-2xl font-bold" aria-live="polite"><span key={value} className="pop">{value}{unit}</span></span>}
        <button type="button" className={btn} aria-label={`Tăng ${label}`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + step))}>+</button>
      </div>
      {children}
    </div>
  );
}

export function Toggle({ label, hint, checked, onChange, disabled }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <label className="flex items-center gap-3 border-b border-surface-2 px-4 py-3.5 last:border-0">
      <span className="flex flex-1 flex-col gap-0.5">
        <span className="text-[15px] font-semibold">{label}</span>
        {hint && <span className="text-xs text-ink-3">{hint}</span>}
      </span>
      <input type="checkbox" role="switch" className="switch" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

/** App đang chạy từ màn hình chính, không phải trong tab trình duyệt. */
export const standalone = matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;

export const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
/** Trình duyệt nằm trong app khác: Google không cho đăng nhập ở đây, và cũng không cài app được. */
export const inApp = /Zalo|FBAN|FBAV|Instagram|TikTok|BytedanceWebview/i.test(navigator.userAgent);

export const DOW = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
export const field = 'h-12 w-full min-w-0 rounded-xl border border-line-strong bg-surface px-3 text-base text-ink';
export const primary = 'press flex h-13 items-center justify-center gap-2 rounded-xl bg-cta px-5 font-bold text-white';
export const ghost = 'flex h-11 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-4 text-sm font-semibold';
