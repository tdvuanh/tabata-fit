import { useState } from 'react';
import { KgStepper } from '../../components/KgStepper';
import { Icon, Stepper, ghost, primary } from '../../ui';
import { useCountdown } from '../../hooks/useCountdown';
import { unlockAudio } from '../../lib/audio';
import { kgVi } from '../../lib/kg';
import { amount, isWeighted, kgField, kgStep, sideNote, type Item } from '../../lib/plan';
import { nextEntry } from '../../lib/session';
import { getData } from '../../lib/store';
import { fmt } from '../../lib/timeline';

// Phần dưới màn tập: mỗi lúc chỉ một bảng hiện ra. Bảng tự giữ số đang nhập, chỉ báo ra ngoài khi xong.

export function RestPanel({ onDone, onSkip }: { onDone: () => void; onSkip: () => void }) {
  const { left, extend } = useCountdown(getData().settings.restSec, onDone);
  return (
    <>
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-sm text-rest">
          <span className="pop tick rounded-full bg-work p-1 text-white"><Icon name="check" size={18} /></span>Xong set, nghỉ nhé
        </span>
        <span className="tracking-tight text-[36px] leading-none font-bold text-rest tabular-nums" role="timer">{fmt(left)}</span>
        <button className={ghost} onClick={() => extend(15)}>+15s</button>
      </div>
      <button className="press flex h-13 items-center justify-center rounded-xl bg-rest px-5 font-bold text-white" onClick={onSkip}>Tập luôn</button>
    </>
  );
}

/** Bài tính theo số lần. Đúng mục tiêu thì bấm một nút; làm khác đi, hoặc chưa biết tạ nặng bao nhiêu, thì mở ô nhập. */
export function RepsPanel({ item, onSave }: { item: Item; onSave: (n: number, kg: number) => void }) {
  const weighted = isWeighted(item.slug);
  const [entry, setEntry] = useState(() => nextEntry(item));
  const [editing, setEditing] = useState(() => weighted && !entry.kg && !item.done.length);
  return (
    <>
      {editing && (
        <div data-tour={weighted ? 'weight' : undefined} className="flex flex-col gap-2.5">
          <Stepper label={`Số lần làm được${sideNote(item.slug)}`} value={entry.n} min={1} max={50} onChange={(n) => setEntry({ ...entry, n })} dot="var(--color-work)" />
          {weighted && <KgStepper {...kgField(item.slug)} value={entry.kg} step={kgStep(item.slug, getData().strength)} onChange={(kg) => setEntry({ ...entry, kg })} />}
        </div>
      )}
      <button data-tour="done" className={primary} onClick={() => { unlockAudio(); onSave(entry.n, entry.kg); }}>Xong {amount(item.slug, entry.n)}{sideNote(item.slug)}{weighted && entry.kg > 0 && `, ${kgVi(entry.kg)} kg`}</button>
      {!editing && <button data-tour="edit" className={ghost} onClick={() => setEditing(true)}>{weighted ? 'Sửa số lần, số kg' : 'Làm được số khác'}</button>}
    </>
  );
}

/** Bài giữ tư thế, tính theo giây. */
export function HoldPanel({ item, onSave }: { item: Item; onSave: (sec: number) => void }) {
  const [holding, setHolding] = useState(false);
  const stop = (sec: number) => {
    setHolding(false);
    if (sec > 0) onSave(sec);
  };
  if (holding) return <HoldTimer seconds={item.target} onStop={stop} />;
  return <button data-tour="hold" className={primary} onClick={() => { unlockAudio(); setHolding(true); }}>Bắt đầu giữ {item.target} giây</button>;
}

function HoldTimer({ seconds, onStop }: { seconds: number; onStop: (sec: number) => void }) {
  const { left } = useCountdown(seconds, () => onStop(seconds));
  return (
    <>
      <p className="text-center tracking-tight text-[48px] leading-none font-bold text-work tabular-nums" role="timer">{left}</p>
      <button className={ghost + ' h-13'} onClick={() => onStop(seconds - left)}>Dừng ở đây</button>
    </>
  );
}
