export function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="flex flex-col rounded-2xl bg-surface shadow-card px-3.5 py-3">
      <span className="tracking-tight text-2xl font-bold">{value}</span>
      <span className="text-[13px] text-ink-3">{label}</span>
    </div>
  );
}
