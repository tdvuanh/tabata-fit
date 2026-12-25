import { useLayoutEffect, useRef, useState } from 'react';

/* ---------- first-run tour: dims the screen, rings [data-tour=target], tooltip beside it ---------- */
export type TourStep = { target: string; text: string };
export function Tour({ steps, onDone }: { steps: TourStep[]; onDone: () => void }) {
  const [i, setI] = useState(0);
  const [r, setR] = useState<DOMRect | null>(null);
  const nextBtn = useRef<HTMLButtonElement>(null);
  const last = i === steps.length - 1;
  const next = () => (last ? onDone() : setI(i + 1));
  useLayoutEffect(() => {
    const el = document.querySelector(`[data-tour="${steps[i].target}"]`);
    if (!el) return next(); // target not on screen (e.g. no sets): skip the step
    el.scrollIntoView({ block: 'center' });
    const measure = () => setR(el.getBoundingClientRect());
    measure();
    void document.fonts?.ready.then(measure); // font tải xong chữ đổi chỗ
    addEventListener('resize', measure);
    nextBtn.current?.focus();
    return () => removeEventListener('resize', measure);
  }, [i]);
  if (!r) return null;
  const pad = 6;
  const below = r.bottom + 200 < innerHeight;
  // keep the ring on screen for targets touching the edge (nav bar)
  const top = Math.max(2, r.top - pad), left = Math.max(2, r.left - pad);
  const ring = { top, left, width: Math.min(innerWidth - 2, r.right + pad) - left, height: Math.min(innerHeight - 2, r.bottom + pad) - top };
  return (
    <div role="dialog" aria-modal="true" aria-label="Hướng dẫn sử dụng" className="fixed inset-0 z-50" onKeyDown={(e) => e.key === 'Escape' && onDone()}>
      <div className="pointer-events-none absolute rounded-2xl shadow-[0_0_0_9999px_rgba(0,0,0,0.72)] ring-2 ring-work transition-all duration-200"
        style={ring} />
      <div className="absolute inset-x-4 mx-auto max-w-sm rounded-2xl border border-line bg-surface p-4 shadow-lg"
        style={below ? { top: r.bottom + pad + 12 } : { bottom: innerHeight - r.top + pad + 12 }}>
        <p className="text-xs font-semibold text-ink-3">{i + 1}/{steps.length}</p>
        <p aria-live="polite" className="mt-1 text-[15px] leading-relaxed">{steps[i].text}</p>
        <div className="mt-3 flex items-center justify-end gap-2">
          {!last && <button className="h-11 px-3 text-sm font-semibold text-ink-3" onClick={onDone}>Bỏ qua</button>}
          <button ref={nextBtn} className="h-11 rounded-full bg-work px-5 text-sm font-bold text-bg" onClick={next}>{last ? 'Bắt đầu tập' : 'Tiếp'}</button>
        </div>
      </div>
    </div>
  );
}
