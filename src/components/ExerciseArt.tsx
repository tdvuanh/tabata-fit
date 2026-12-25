import { useEffect, useState } from 'react';
import { frameUrl } from '../lib/exercises';

/* ---------- hình minh hoạ: 3 khung SVG trắng dùng làm mask, tô bằng currentColor nên đổi màu theo nền ---------- */
const SEQ = [1, 2, 3, 2] as const;
export function ExerciseArt({ slug, play = true, className = '' }: { slug: string; play?: boolean; className?: string }) {
  const [k, setK] = useState(0);
  useEffect(() => {
    if (!play || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setK((n) => (n + 1) % SEQ.length), 550);
    return () => clearInterval(t);
  }, [play, slug]);
  const frames = play ? ([1, 2, 3] as const) : ([1] as const);
  return (
    <div className={`relative ${className}`} aria-hidden="true">
      {frames.map((i) => {
        const m = `url(${frameUrl(slug, i)}) center / contain no-repeat`;
        return <div key={i} className="absolute inset-0 bg-current" style={{ mask: m, WebkitMask: m, opacity: (play ? SEQ[k] : 1) === i ? 1 : 0 }} />;
      })}
    </div>
  );
}
