import { useRef, useState } from 'react';
import { clampKg, kgVi, parseKg } from '../lib/kg';
import { Stepper } from '../ui';

const JUMPS = [-5, 5, 10, 15];

/** Ô nhập mức tạ: gõ thẳng số, bấm từng nấc, hoặc cộng nhanh. */
export function KgStepper({ label, value, step, max, onChange }: { label: string; value: number; step: number; max: number; onChange: (kg: number) => void }) {
  // chữ đang gõ, giữ riêng để "7," không bị đổi thành "7" giữa chừng
  const [text, setText] = useState<string>();
  const box = useRef<HTMLLabelElement>(null);
  const set = (kg: number) => {
    setText(undefined);
    onChange(clampKg(kg, max));
    // gọi animate thay vì đổi key, để ô đang gõ không mất bàn phím
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) box.current?.animate({ scale: [0.9, 1.05, 1] }, 220);
  };
  const type = (t: string) => {
    const kg = parseKg(t.trim());
    if (kg === undefined) return;
    setText(t.trim());
    onChange(clampKg(kg, max));
  };
  const input = (
    <label ref={box} className="flex items-baseline gap-1 rounded-xl border border-line-strong px-3 py-1 text-2xl font-bold tracking-tight focus-within:border-work focus-within:ring-1 focus-within:ring-work">
      <input aria-label={`${label}, kg`} inputMode="decimal" autoComplete="off" className="w-20 bg-transparent text-right outline-none!"
        value={text ?? kgVi(value)} onFocus={(e) => e.currentTarget.select()} onChange={(e) => type(e.target.value)} onBlur={() => setText(undefined)} />kg
    </label>
  );
  return (
    <Stepper label={label} value={value} step={step} max={max} onChange={set} dot="var(--color-ink)" display={input}>
      <div className="grid grid-cols-4 gap-2">
        {JUMPS.map((j) => (
          <button key={j} type="button" aria-label={`${j < 0 ? 'Bớt' : 'Thêm'} ${Math.abs(j)} kg`} disabled={j < 0 ? value <= 0 : value >= max} onClick={() => set(value + j)}
            className="h-11 rounded-xl bg-surface-2 text-[15px] font-semibold disabled:opacity-30">{j < 0 ? '−' : '+'}{Math.abs(j)}</button>
        ))}
      </div>
    </Stepper>
  );
}
