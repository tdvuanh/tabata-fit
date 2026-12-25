import { useEffect, useRef, useState } from 'react';
import type { Exercise } from '../lib/exercises';
import type { Sel } from '../body/viewer';
import { Art } from './Library';

type Viewer = typeof import('../body/viewer');
const progress = new Set<(f: number) => void>();
let loading: Promise<Viewer> | null = null;
let ready: Viewer | null = null;
/** three.js và lưới chỉ tải ở lần đầu cần tới, sau đó cả app dùng chung. Lỗi thì lần sau thử lại. */
function getViewer() {
  loading ??= import('../body/viewer')
    .then(async (v) => { await v.load((f) => progress.forEach((l) => l(f))); return (ready = v); })
    .catch((e) => { loading = null; throw e; });
  return loading;
}

const pill = (on: boolean) => `h-11 rounded-full px-3.5 text-[13px] font-semibold ${on ? 'bg-ink text-bg' : 'bg-surface-2/90 text-ink-2'}`;

export type Layer = 0 | 1 | 2 | 4;

/** Mô hình 3D. Có `ex` thì tập bài đó; không thì đứng yên, chạm vào cơ để chọn. Máy không chạy được 3D thì hiện hình vẽ. */
export function Body3D({ ex, sel, layer = 0, onPick, onReady, scroll, controls, playing = true, className = '' }: {
  ex?: Exercise; sel?: Sel; layer?: Layer; onPick?: (i: number | null) => void; onReady?: (v: Viewer) => void;
  scroll?: boolean; controls?: boolean; playing?: boolean; className?: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [v, setV] = useState<Viewer | null>(ready);
  const [frac, setFrac] = useState(0);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [moves, setMoves] = useState(false);
  const [play, setPlay] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches);
  const cb = useRef({ onPick, onReady });
  cb.current = { onPick, onReady };

  useEffect(() => {
    if (v) return;
    let alive = true;
    progress.add(setFrac);
    getViewer().then((x) => alive && setV(x), (e) => { console.error(e); if (alive) setFailed(true); });
    return () => { alive = false; progress.delete(setFrac); };
  }, []);
  useEffect(() => {
    if (!v || !host.current) return;
    const off = v.attach(host.current, { scroll, busy: setBusy, pick: cb.current.onPick && ((i) => cb.current.onPick?.(i)) });
    cb.current.onReady?.(v);
    return off;
  }, [v]);
  useEffect(() => { if (v) setMoves(v.move(ex ?? null)); }, [v, ex]);
  useEffect(() => v?.setPlaying(play && playing), [v, ex, play, playing]);
  useEffect(() => { if (v && !ex) v.setLayer(layer); }, [v, ex, layer]);
  useEffect(() => { if (v && !ex) v.select(sel ?? null); }, [v, ex, sel]);

  return (
    <div className={`relative overflow-hidden rounded-3xl border border-line bg-surface ${className}`}>
      <div ref={host} className={`absolute inset-x-0 ${ex ? 'top-6' : 'top-0'} ${controls ? 'bottom-15' : 'bottom-0'}`} role="img" aria-label={ex ? `Mô hình 3D tập ${ex.name}` : 'Mô hình cơ thể 3D'} />
      {!v && !failed && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-sm text-ink-3" role="status">
          Đang tải mô hình 3D
          <span className="h-1.5 w-40 overflow-hidden rounded-full bg-surface-2"><span className="block h-full bg-work" style={{ width: `${frac * 100}%` }} /></span>
        </div>
      )}
      {failed && (ex
        ? <Art slug={ex.slug} className="size-full text-ink" />
        : <p className="absolute inset-0 flex items-center justify-center p-8 text-center text-sm text-ink-3">Không mở được mô hình 3D trên máy này. Kiểm tra mạng rồi mở lại trang.</p>)}
      {busy && <p className="absolute inset-x-0 bottom-3 text-center text-xs text-ink-3" role="status">Đang tải lớp chi tiết</p>}
      {v && controls && (
        <div className="absolute inset-x-3 bottom-3 flex items-center gap-1.5">
          {([[0, 'Trước'], [90, 'Bên'], [180, 'Sau']] as const).map(([d, t]) => <button key={d} className={pill(false)} onClick={() => v.view(d)}>{t}</button>)}
          <span className="flex-1" />
          {moves && <button className={pill(true)} onClick={() => setPlay(!play)}>{play ? 'Dừng' : 'Chạy'}</button>}
        </div>
      )}
      {ex && v && (
        <p className="pointer-events-none absolute top-3 left-4 flex gap-3 text-xs text-ink-2">
          <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-[#f0483f]" />Cơ chính</span>
          {ex.secondary.length > 0 && <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-[#ffa63d]" />Cơ phụ</span>}
        </p>
      )}
    </div>
  );
}

export function BodyCredit() {
  const a = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noreferrer">{t}</a>;
  return (
    <p className="text-center text-[11px] leading-relaxed text-ink-3">
      Mô hình 3D dựng từ {a('https://github.com/Z-Anatomy', 'Z-Anatomy')} (gốc từ BodyParts3D, © The Database Center for Life Science, CC BY 4.0),
      lớp mạc theo {a('https://github.com/nqwrc/3d-anatomy', 'nqwrc/3d-anatomy')}, khuôn mặt từ {a('https://github.com/makehumancommunity/makehuman', 'MakeHuman')} (CC0).
      Đã giản lược, gộp cơ và thêm khung xương cử động. Giấy phép {a('https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 4.0')}.
      Phần cơ tô màu là mức ước lượng để học.
    </p>
  );
}
