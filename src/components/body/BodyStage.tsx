import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react';
import type { BodyViewerState } from '../../hooks/useBodyViewer';

export const stagePill = (on = false) => `h-11 rounded-full px-3.5 text-[13px] font-semibold ${on ? 'bg-work text-white' : 'bg-surface/90 text-ink-2'}`;
const VIEWS = [[0, 'Trước'], [90, 'Bên'], [180, 'Sau']] as const;

/** Khung chứa canvas 3D: báo đang tải, báo lỗi, gắn canvas và nút góc nhìn. Mô hình đang làm gì là việc của component gọi nó. */
export function BodyStage({ state, label, poster, fallback, legend, actions, onPick, scroll, className = '' }: {
  state: BodyViewerState; label: string; /** hình hiện trong lúc chờ tải */ poster: ReactNode; fallback: ReactNode; legend?: ReactNode; actions?: ReactNode;
  onPick?: (part: number | null) => void;
  /** vuốt dọc thì cuộn trang chứ không xoay */
  scroll?: boolean; className?: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const viewer = state.status === 'ready' ? state.viewer : null;
  const pickable = !!onPick;
  const pick = useEffectEvent((part: number | null) => onPick?.(part));

  useEffect(() => {
    if (!viewer || !host.current) return;
    return viewer.attach(host.current, { scroll, onBusy: setBusy, onPick: pickable ? (part) => pick(part) : undefined });
  }, [viewer, scroll, pickable]);

  return (
    <div className={`relative overflow-hidden rounded-3xl bg-leaf ${className}`}>
      <div ref={host} role="img" aria-label={label} className={`absolute inset-x-0 bottom-15 ${legend ? 'top-6' : 'top-0'}`} />
      {state.status === 'loading' && <Loading progress={state.progress}>{poster}</Loading>}
      {state.status === 'failed' && fallback}
      {busy && <p className="absolute inset-x-0 bottom-16 text-center text-xs text-ink-2" role="status">Đang tải lớp chi tiết</p>}
      {viewer && (
        <>
          {legend}
          <div className="absolute inset-x-3 bottom-3 flex items-center gap-1.5">
            {VIEWS.map(([deg, name]) => <button key={deg} className={stagePill()} onClick={() => viewer.view(deg)}>{name}</button>)}
            <span className="flex-1" />
            {actions}
          </div>
        </>
      )}
    </div>
  );
}

function Loading({ progress, children }: { progress: number; children: ReactNode }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center gap-2 px-4 py-5 text-sm text-ink-2" role="status">
      <div className="min-h-0 w-full flex-1">{children}</div>
      Đang tải mô hình 3D
      <span className="h-1.5 w-40 overflow-hidden rounded-full bg-surface"><span className="block h-full bg-work" style={{ width: `${progress * 100}%` }} /></span>
    </div>
  );
}
