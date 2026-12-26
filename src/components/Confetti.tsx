import type { CSSProperties } from 'react';

const COLORS = ['var(--color-work)', 'var(--color-sun)', 'var(--color-cta)', 'var(--color-rest)'];

/** Pháo giấy rơi một lần khi xong buổi. Không chặn bấm, máy đặt giảm chuyển động thì không hiện. */
export function Confetti() {
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      {Array.from({ length: 36 }, (_, i) => (
        <span key={i} className="confetti" style={{
          left: `${(i * 37) % 100}%`, background: COLORS[i % COLORS.length], animationDelay: `${(i * 53) % 500}ms`,
          '--drift': `${((i * 29) % 80) - 40}px`, '--spin': `${360 + ((i * 97) % 540)}deg`,
        } as CSSProperties} />
      ))}
    </div>
  );
}
