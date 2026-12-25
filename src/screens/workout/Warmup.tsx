import { useEffect, useState } from 'react';
import { ExerciseModel } from '../../components/body/ExerciseModel';
import { useCountdown } from '../../hooks/useCountdown';
import { useWakeLock } from '../../hooks/useWakeLock';
import { say } from '../../lib/audio';
import { getData } from '../../lib/store';
import { fmt } from '../../lib/timeline';
import { WARMUP } from '../../lib/warmup';
import { Footer, Icon, ghost, primary } from '../../ui';

/** Khởi động có đếm giờ, hết động tác này tự sang động tác sau, hết cả thì vào bài đầu tiên. */
export function Warmup({ onDone, onExit }: { onDone: () => void; onExit: () => void }) {
  const [index, setIndex] = useState(0);
  useWakeLock(getData().settings.wakeLock);
  const step = WARMUP[index], last = index === WARMUP.length - 1;
  const next = () => (last ? onDone() : setIndex(index + 1));
  useEffect(() => say(step.vi), [step]);
  return (
    <div className="mx-auto flex h-full max-w-md flex-col">
      <main className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 pt-[calc(env(safe-area-inset-top)+16px)] pb-5">
        <div className="flex items-center justify-between">
          <button aria-label="Thoát khởi động" onClick={onExit} className="flex size-11 items-center justify-center rounded-full bg-surface shadow-card"><Icon name="close" /></button>
          <p className="text-sm font-semibold">Khởi động {index + 1}/{WARMUP.length}</p>
          <button className="h-11 min-w-11 text-sm font-semibold text-ink-3" onClick={onDone}>Bỏ qua</button>
        </div>
        <ExerciseModel exercise={step.exercise} art={step.art} className="h-[46vh] shrink-0" />
        <div>
          <h1 className="text-[24px] leading-tight font-bold">{step.vi}</h1>
          <p className="mt-1 text-[15px] leading-relaxed text-ink-2">{step.how}</p>
        </div>
      </main>
      <Footer className="flex flex-col gap-3">
        <Clock key={index} seconds={step.seconds} onEnd={next} />
        <button className={last ? primary : ghost + ' h-13'} onClick={next}>{last ? 'Vào bài đầu tiên' : 'Động tác tiếp theo'}</button>
      </Footer>
    </div>
  );
}

function Clock({ seconds, onEnd }: { seconds: number; onEnd: () => void }) {
  const { left } = useCountdown(seconds, onEnd);
  return <p className="text-center tracking-tight text-[48px] leading-none font-bold text-work tabular-nums" role="timer">{fmt(left)}</p>;
}
