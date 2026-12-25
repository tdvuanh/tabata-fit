import { useLayoutEffect, useRef, useState } from 'react';
import { actions, useData, type Settings } from '../lib/store';

export type TourStep = { target: string; text: string };
const TOURS = ['tourPlan', 'tourHome', 'tourSession', 'tourSend', 'setsTourDone'] as const satisfies (keyof Settings)[];
type TourName = (typeof TOURS)[number];

const mark = (names: readonly TourName[], seen: boolean) => actions.setSettings(Object.fromEntries(names.map((n) => [n, seen])));
/** Để mọi hướng dẫn hiện lại từ đầu. */
export const replayTours = () => mark(TOURS, false);

/** Hướng dẫn của một màn, chỉ hiện lần đầu tới màn đó. */
export function Tour({ name, steps }: { name: TourName; steps: TourStep[] }) {
  const seen = useData().settings[name];
  return seen ? null : <TourSteps steps={steps} onDone={() => mark([name], true)} />;
}

const find = (s: TourStep) => document.querySelector(`[data-tour="${s.target}"]`);

/* ---------- dims the screen, rings [data-tour=target], tooltip beside it ---------- */
function TourSteps({ steps: all, onDone: finish }: { steps: TourStep[]; onDone: () => void }) {
  const [steps, setSteps] = useState<TourStep[]>([]);
  const [i, setI] = useState(0);
  const [r, setR] = useState<DOMRect | null>(null);
  const nextBtn = useRef<HTMLButtonElement>(null);
  // màn dài đã cuộn xuống theo các bước, xong thì về lại chỗ đầu
  const onDone = () => { if (steps[0]) find(steps[0])?.scrollIntoView({ block: 'center' }); finish(); };
  const last = i === steps.length - 1;
  const next = () => (last ? onDone() : setI(i + 1));
  // chỉ giữ những bước có phần tử trên màn, để số thứ tự không nhảy
  useLayoutEffect(() => {
    const shown = all.filter(find);
    if (shown.length) setSteps(shown);
    else onDone();
  }, []);
  useLayoutEffect(() => {
    const el = steps[i] && find(steps[i]);
    if (!el) return;
    el.scrollIntoView({ block: 'center' });
    const measure = () => setR(el.getBoundingClientRect());
    measure();
    void document.fonts?.ready.then(measure); // font tải xong chữ đổi chỗ
    addEventListener('resize', measure);
    nextBtn.current?.focus();
    return () => removeEventListener('resize', measure);
  }, [i, steps]);
  if (!r) return null;
  const pad = 6;
  const below = r.bottom + 200 < innerHeight;
  const above = r.top > 200;
  // keep the ring on screen for targets touching the edge (nav bar)
  const top = Math.max(2, r.top - pad), left = Math.max(2, r.left - pad);
  const ring = { top, left, width: Math.min(innerWidth - 2, r.right + pad) - left, height: Math.min(innerHeight - 2, r.bottom + pad) - top };
  return (
    <div role="dialog" aria-modal="true" aria-label="Hướng dẫn sử dụng" className="fixed inset-0 z-50" onKeyDown={(e) => e.key === 'Escape' && onDone()}>
      <div className="pointer-events-none absolute rounded-2xl shadow-[0_0_0_9999px_rgba(0,0,0,0.72)] ring-2 ring-work transition-all duration-200"
        style={ring} />
      <div className="absolute inset-x-4 mx-auto max-w-sm rounded-2xl border border-line bg-surface p-4 shadow-lg"
        style={below ? { top: r.bottom + pad + 12 } : !above ? { bottom: 12 } : { bottom: innerHeight - r.top + pad + 12 }}>
        {steps.length > 1 && <p className="text-xs font-semibold text-ink-3">{i + 1}/{steps.length}</p>}
        <p aria-live="polite" className="mt-1 text-[15px] leading-relaxed">{steps[i].text}</p>
        <div className="mt-3 flex items-center justify-end gap-2">
          {!last && <button className="h-11 px-3 text-sm font-semibold text-ink-3" onClick={onDone}>Bỏ qua</button>}
          <button ref={nextBtn} className="h-11 rounded-full bg-work px-5 text-sm font-bold text-bg" onClick={next}>{last ? 'Đã hiểu' : 'Tiếp'}</button>
        </div>
      </div>
    </div>
  );
}
