import { useState } from 'react';
import { Tour } from '../../components/Tour';
import { ExerciseModel } from '../../components/body/ExerciseModel';
import { useWakeLock } from '../../hooks/useWakeLock';
import { mark } from '../../lib/analytics';
import { buzz, say } from '../../lib/audio';
import { getExercise } from '../../lib/exercises';
import { GUIDE } from '../../lib/guide';
import { kgVi } from '../../lib/kg';
import { amount, currentItem, isTimed, nameVi, neighbor, setsDone, sideNote, type Item, type Profile, type StrengthLog } from '../../lib/plan';
import { addSet, closeSession, isOver, skipExercise, swapExercise } from '../../lib/session';
import { actions, getData } from '../../lib/store';
import { Footer, Icon, ghost, go } from '../../ui';
import { HoldPanel, RepsPanel, RestPanel } from './panels';

const TOUR = [
  { target: 'model', text: 'Làm theo mô hình này. Kéo ngang để xoay, cách làm từng bước ghi ngay bên dưới.' },
  { target: 'weight', text: 'Lần đầu tập với tạ thì ghi quả tạ nặng mấy kg: bấm +5, +10, hoặc chạm vào số để gõ, 7,5 cũng được. Set sau app điền sẵn.' },
  { target: 'done', text: 'Tập đủ số lần ghi trên nút thì bấm vào đây. App lưu lại rồi đếm giờ nghỉ cho bạn.' },
  { target: 'hold', text: 'Vào tư thế xong thì bấm nút này. App đếm giờ, hết giờ tự lưu rồi cho bạn nghỉ.' },
  { target: 'edit', text: 'Làm được ít hơn hoặc nhiều hơn thì bấm đây để sửa số.' },
  { target: 'skip', text: 'Bị đau hoặc không làm được thì bỏ bài này, app sang bài kế tiếp.' },
];

/** Màn đang tập: nối các bước của buổi (lib/session) với phần lưu, tiếng nói và giao diện. */
export function Session({ log, profile, onDone }: { log: StrengthLog; profile: Profile; onDone: () => void }) {
  const [resting, setResting] = useState(false);
  useWakeLock(getData().settings.wakeLock);
  const index = currentItem(log);
  const item = log.items.at(index);
  if (index < 0 || !item) return null;

  const update = (next: StrengthLog, rest: boolean) => {
    const over = isOver(next);
    // chưa làm set nào thì vẫn đóng buổi lại, nhưng không tính là một buổi tập
    actions.saveStrength(over ? closeSession(next) : next);
    setResting(rest);
    if (over) {
      say('Xong buổi tập');
      if (setsDone(next)) mark('/xong-buoi-tap');
      onDone();
    } else if (rest) say('Nghỉ');
  };
  const save = (n: number, kg?: number) => { buzz(40); update(addSet(log, n, kg), true); };
  const exit = () => {
    if (confirm('Thoát buổi tập? Các set đã xong vẫn được lưu, bạn có thể vào tập tiếp trong 3 tiếng.')) go('#/');
  };

  const Entry = isTimed(item.slug) ? HoldPanel : RepsPanel;
  return (
    <div className="mx-auto flex h-full max-w-md flex-col">
      <main className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 pt-[calc(env(safe-area-inset-top)+16px)] pb-5">
        <div className="flex items-center justify-between">
          <button aria-label="Thoát buổi tập" onClick={exit} className="flex size-11 items-center justify-center rounded-full bg-surface shadow-card"><Icon name="close" /></button>
          <p className="text-sm font-semibold">Bài {index + 1}/{log.items.length} · Set {item.done.length + 1}/{item.sets}</p>
          <button data-tour="skip" className="h-11 min-w-11 text-sm font-semibold text-ink-3" onClick={() => update(skipExercise(log), false)}>Bỏ bài</button>
        </div>
        <SessionProgress log={log} index={index} />
        <div data-tour="model" className="shrink-0"><ExerciseModel exercise={getExercise(item.slug)!} className="h-[38vh]" /></div>
        <Instructions item={item} />
        {!item.done.length && <SwapButtons item={item} profile={profile} onSwap={(slug) => update(swapExercise(log, slug), resting)} />}
      </main>
      <Footer className="flex flex-col gap-3">
        {resting
          ? <RestPanel onDone={() => { setResting(false); say(`Tập, ${nameVi(item.slug)}`); }} onSkip={() => setResting(false)} />
          : <Entry key={`${index} ${item.slug}`} item={item} onSave={save} />}
      </Footer>
      {!resting && <Tour name="tourSession" steps={TOUR} />}
    </div>
  );
}

function SessionProgress({ log, index }: { log: StrengthLog; index: number }) {
  return (
    <div className="flex shrink-0 gap-1" role="img" aria-label={`Đã xong ${setsDone(log)} set`}>
      {log.items.map((x, i) => (
        <span key={x.slot} className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
          <span className="block h-full rounded-full bg-work transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${i < index ? 100 : (x.done.length / x.sets) * 100}%` }} />
        </span>
      ))}
    </div>
  );
}

function Instructions({ item }: { item: Item }) {
  return (
    <>
      <div>
        <h1 className="text-[24px] leading-tight font-bold">{nameVi(item.slug)}</h1>
        <p className="text-[15px] text-ink-2">Mục tiêu {amount(item.slug, item.target)}{sideNote(item.slug)}{item.kg ? `, ${kgVi(item.kg)} kg` : ''}</p>
        {item.why && <p className="text-xs text-ink-3">{item.why}</p>}
      </div>
      <ol className="flex list-decimal flex-col gap-1 pl-5 text-sm leading-relaxed text-ink-2">
        {GUIDE[item.slug]?.how.map((h) => <li key={h}>{h}</li>)}
      </ol>
    </>
  );
}

/** Đổi sang bài cùng nhóm dễ hơn hoặc khó hơn, chỉ khi chưa làm set nào. */
function SwapButtons({ item, profile, onSwap }: { item: Item; profile: Profile; onSwap: (slug: string) => void }) {
  const easier = neighbor(item.slot, item.slug, -1, profile), harder = neighbor(item.slot, item.slug, 1, profile);
  if (!easier && !harder) return null;
  return (
    <div className="flex gap-2">
      {easier && <button className={ghost + ' h-auto min-h-11 flex-1 py-2'} onClick={() => onSwap(easier)}>Dễ hơn: {nameVi(easier)}</button>}
      {harder && <button className={ghost + ' h-auto min-h-11 flex-1 py-2'} onClick={() => onSwap(harder)}>Khó hơn: {nameVi(harder)}</button>}
    </div>
  );
}
