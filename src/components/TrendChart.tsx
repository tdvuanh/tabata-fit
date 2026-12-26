import { ticks } from '../lib/history';
import { kgVi } from '../lib/kg';

const W = 322, H = 150, L = 34, R = 14, T = 24, B = 24;

/** Đường nối giá trị từng buổi, cần ít nhất hai buổi. Số chi tiết nằm ở danh sách bên dưới biểu đồ. */
export function TrendChart({ points, unit, label }: { points: { at: string; value: number }[]; unit: string; label: string }) {
  const values = points.map((p) => p.value), marks = ticks(values), [lo, , hi] = marks;
  const x = (i: number) => L + (i * (W - L - R)) / (points.length - 1);
  const y = (v: number) => T + ((hi - v) * (H - T - B)) / (hi - lo);
  const end = points.length - 1, last = values[end];
  return (
    <svg role="img" aria-label={`${label}: từ ${kgVi(values[0])} ${unit} ngày ${points[0].at} tới ${kgVi(last)} ${unit} ngày ${points[end].at}`} viewBox={`0 0 ${W} ${H}`} className="block w-full">
      {marks.map((v) => (
        <g key={v}>
          <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} className="stroke-line" />
          <text x={L - 8} y={y(v) + 4} textAnchor="end" className="fill-ink-3 text-[12px]">{kgVi(v)}</text>
        </g>
      ))}
      <polyline fill="none" strokeWidth={2} strokeLinejoin="round" className="stroke-work" points={values.map((v, i) => `${x(i)},${y(v)}`).join(' ')} />
      {points.map((p, i) => <circle key={i} cx={x(i)} cy={y(p.value)} r={4.5} strokeWidth={2} className="fill-work stroke-surface"><title>{`${p.at}: ${kgVi(p.value)} ${unit}`}</title></circle>)}
      {/* đi xuống thì đặt số dưới điểm cuối để không đè lên đường */}
      <text x={x(end)} y={y(last) + (last < values[end - 1] && y(last) + 20 < H - B ? 20 : -10)} textAnchor="end" className="fill-ink text-[13px] font-bold">{kgVi(last)} {unit}</text>
      <text x={L} y={H - 4} className="fill-ink-3 text-[12px]">{points[0].at}</text>
      <text x={W - R} y={H - 4} textAnchor="end" className="fill-ink-3 text-[12px]">{points[end].at}</text>
    </svg>
  );
}
