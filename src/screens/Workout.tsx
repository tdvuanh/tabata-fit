import { useEffect, useRef, useState } from 'react';
import { actions, getData, uid, useData } from '../lib/store';
import { REST_SEC, activeLog, buildWorkout, currentItem, fresh, isTimed, isWeighted, minutes, nameVi, neighbor, setsDone, type Item, type StrengthLog } from '../lib/plan';
import { GUIDE } from '../lib/guide';
import { getExercise } from '../lib/exercises';
import { fmt } from '../lib/timeline';
import { beep, buzz, say, unlockAudio } from '../lib/audio';
import { Icon, Screen, Stepper, TopBar, ghost, go, primary, useWakeLock } from '../ui';
import { Art } from './Library';
import { Body3D } from './Body3D';

const side = (slug: string) => (GUIDE[slug]?.side ? ' mỗi bên' : '');
const unit = (slug: string) => (isTimed(slug) ? 'giây' : 'lần');
export const itemLine = (it: Item) => `${it.sets} set × ${it.target} ${unit(it.slug)}${side(it.slug)}${it.kg ? ` · ${it.kg} kg` : ''}`;

/* ---------- #/workout: xem trước, tập, xong ---------- */
export function Workout() {
  const { profile, strength } = useData();
  const [doneId, setDoneId] = useState<string>();
  const active = activeLog(strength);
  const finished = strength.find((l) => l.id === doneId);
  useEffect(() => { if (!profile) go('#/plan'); }, [profile]);
  if (!profile) return null;
  if (finished) return <Done log={finished} />;
  if (active) return <Session log={active} onDone={() => setDoneId(active.id)} />;

  const { day, items } = buildWorkout(profile, strength);
  const start = () => {
    unlockAudio();
    actions.saveStrength({ id: uid(), day, startedAt: new Date().toISOString(), items });
  };
  return (
    <Screen footer={
      <div className="shrink-0 border-t border-[#22252a] bg-bar px-5 pt-3.5 pb-[max(20px,env(safe-area-inset-bottom))]">
        <button className={primary + ' w-full'} onClick={start}>Bắt đầu tập</button>
      </div>}>
      <TopBar title={`Buổi ${day}`} back="#/" />
      <p className="text-sm leading-relaxed text-ink-2">Toàn thân, chừng {minutes(items)} phút. Khởi động 5 phút trước: đi bộ tại chỗ, xoay vai, xoay hông, squat không tạ vài cái.</p>
      <ul className="flex flex-col gap-2">
        {items.map((it) => (
          <li key={it.slot}>
            <a href={`#/library/${it.slug}`} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-2 pr-3">
              <Art slug={it.slug} play={false} className="size-15 shrink-0 rounded-xl bg-surface-2 text-ink" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-semibold">{nameVi(it.slug)}</span>
                <span className="text-[13px] text-ink-2">{itemLine(it)}</span>
                {it.why && <span className="text-xs text-ink-3">{it.why}</span>}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </Screen>
  );
}

/** Đếm lùi theo mốc thời gian, nên khoá màn hình rồi mở lại vẫn đúng. */
function useCountdown(until: number | null, onEnd: () => void) {
  const [now, setNow] = useState(Date.now());
  const end = useRef(onEnd);
  end.current = onEnd;
  useEffect(() => {
    if (!until) return;
    let last = -1;
    const tick = () => {
      const left = Math.ceil((until - Date.now()) / 1000);
      setNow(Date.now());
      if (left <= 0) { clearInterval(t); beep(true); buzz(); end.current(); }
      else if (left <= 3 && left !== last) beep();
      last = left;
    };
    const t = setInterval(tick, 200);
    setNow(Date.now());
    return () => clearInterval(t);
  }, [until]);
  return until ? Math.max(0, Math.ceil((until - now) / 1000)) : 0;
}

function Session({ log, onDone }: { log: StrengthLog; onDone: () => void }) {
  const k = currentItem(log);
  const it = log.items[k] as Item | undefined;
  const [n, setN] = useState(it?.target ?? 0);
  const [kg, setKg] = useState(it?.kg ?? 0);
  const [rest, setRest] = useState<number | null>(null);
  const [hold, setHold] = useState<number | null>(null);
  const restLeft = useCountdown(rest, () => { setRest(null); if (it) say(`Tập, ${nameVi(it.slug)}`); });
  const holdLeft = useCountdown(hold, () => save(it!.target));
  useWakeLock(getData().settings.wakeLock);
  // sang bài khác hoặc đổi độ khó: lấy lại mức của bài đó
  useEffect(() => { if (it) { setN(it.target); setKg(it.kg ?? 0); } }, [k, it?.slug]);

  /** Sửa bài đang tập; trả về false khi cả buổi đã xong. */
  const put = (patch: Partial<Item>) => {
    const next: StrengthLog = { ...log, items: log.items.map((x, i) => (i === k ? { ...x, ...patch } : x)) };
    const more = currentItem(next) >= 0;
    if (more) actions.saveStrength(next);
    else finish(next);
    return more;
  };
  const finish = (l: StrengthLog) => {
    // chưa làm set nào thì vẫn đóng buổi lại, nhưng không tính là một buổi tập
    actions.saveStrength({ ...l, finishedAt: new Date().toISOString() });
    say('Xong buổi tập');
    onDone();
  };
  function save(count: number) {
    setHold(null);
    if (count <= 0) return;
    if (put({ done: [...it!.done, { n: count, ...(isWeighted(it!.slug) && kg > 0 ? { kg } : {}) }] })) {
      setRest(Date.now() + REST_SEC * 1000);
      say('Nghỉ');
    }
  }
  const swap = (slug: string) => put({ ...fresh(it!.slot, slug, it!.sets), why: 'Bạn tự đổi', kg: undefined });
  const exit = () => {
    if (confirm('Thoát buổi tập? Các set đã xong vẫn được lưu, bạn có thể vào tập tiếp trong 3 tiếng.')) go('#/');
  };

  if (!it) return null;
  const ex = getExercise(it.slug)!;
  const timed = isTimed(it.slug);
  const { profile } = getData();
  const easier = profile && !it.done.length && neighbor(it.slot, it.slug, -1, profile);
  const harder = profile && !it.done.length && neighbor(it.slot, it.slug, 1, profile);

  return (
    <div className="mx-auto flex h-full max-w-md flex-col">
      <main className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 pt-[calc(env(safe-area-inset-top)+16px)] pb-5">
        <div className="flex items-center justify-between">
          <button aria-label="Thoát buổi tập" onClick={exit} className="flex size-11 items-center justify-center rounded-full bg-surface"><Icon name="close" /></button>
          <p className="text-sm font-semibold">Bài {k + 1}/{log.items.length} · Set {it.done.length + 1}/{it.sets}</p>
          <button className="h-11 min-w-11 text-sm font-semibold text-ink-3" onClick={() => { setRest(null); setHold(null); put({ skipped: true }); }}>Bỏ bài</button>
        </div>
        <div className="flex shrink-0 gap-1" role="img" aria-label={`Đã xong ${setsDone(log)} set`}>
          {log.items.map((x, i) => (
            <span key={x.slot} className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
              <span className="block h-full bg-work" style={{ width: `${i < k ? 100 : (x.done.length / x.sets) * 100}%` }} />
            </span>
          ))}
        </div>
        <Body3D ex={ex} scroll controls className="h-[38vh] shrink-0" />
        <div>
          <h1 className="text-[24px] leading-tight font-bold">{nameVi(it.slug)}</h1>
          <p className="text-[15px] text-ink-2">Mục tiêu {it.target} {unit(it.slug)}{side(it.slug)}{it.kg ? `, ${it.kg} kg` : ''}</p>
          {it.why && <p className="text-xs text-ink-3">{it.why}</p>}
        </div>
        <ol className="flex list-decimal flex-col gap-1 pl-5 text-sm leading-relaxed text-ink-2">
          {GUIDE[it.slug]?.how.map((h) => <li key={h}>{h}</li>)}
        </ol>
        {(easier || harder) && (
          <div className="flex gap-2">
            {easier && <button className={ghost + ' h-auto min-h-11 flex-1 py-2'} onClick={() => swap(easier)}>Dễ hơn: {nameVi(easier)}</button>}
            {harder && <button className={ghost + ' h-auto min-h-11 flex-1 py-2'} onClick={() => swap(harder)}>Khó hơn: {nameVi(harder)}</button>}
          </div>
        )}
      </main>

      <div className="flex shrink-0 flex-col gap-3 border-t border-[#22252a] bg-bar px-5 pt-3.5 pb-[max(20px,env(safe-area-inset-bottom))]">
        {rest ? (
          <>
            <div className="flex items-center justify-between">
              <span className="text-sm text-rest-ink">Nghỉ, lấy lại hơi</span>
              <span className="font-num text-[44px] leading-none font-extrabold text-rest tabular-nums" role="timer">{fmt(restLeft)}</span>
              <button className={ghost} onClick={() => setRest(rest + 15000)}>+15s</button>
            </div>
            <button className="flex h-13 items-center justify-center rounded-full bg-rest px-5 font-bold text-bg" onClick={() => setRest(null)}>Tập luôn</button>
          </>
        ) : timed ? (
          hold ? (
            <>
              <p className="text-center font-num text-[56px] leading-none font-extrabold text-work tabular-nums" role="timer">{holdLeft}</p>
              <button className={ghost + ' h-13'} onClick={() => save(it.target - holdLeft)}>Dừng ở đây</button>
            </>
          ) : <button className={primary} onClick={() => { unlockAudio(); setHold(Date.now() + it.target * 1000); }}>Bắt đầu giữ {it.target} giây</button>
        ) : (
          <>
            <div className={isWeighted(it.slug) ? 'grid grid-cols-2 gap-2.5' : ''}>
              <Stepper label={`Số lần làm được${side(it.slug)}`} value={n} min={1} max={50} onChange={setN} dot="var(--color-work)" />
              {isWeighted(it.slug) && <Stepper label="Quả tạ nặng" unit="kg" value={kg} max={60} onChange={setKg} dot="var(--color-ink)" />}
            </div>
            <button className={primary} onClick={() => { unlockAudio(); save(n); }}>Xong set {it.done.length + 1}</button>
          </>
        )}
      </div>
    </div>
  );
}

function Done({ log }: { log: StrengthLog }) {
  const did = log.items.filter((i) => i.done.length);
  return (
    <Screen footer={<div className="shrink-0 bg-bar px-5 pt-3.5 pb-[max(20px,env(safe-area-inset-bottom))]"><a href="#/" className={primary}>Về trang chính</a></div>}>
      <h1 className="font-num text-[40px] leading-none font-extrabold text-work uppercase">{did.length ? 'Xong buổi!' : 'Đã đóng buổi'}</h1>
      <p className="text-sm text-ink-2">{did.length ? `${setsDone(log)} set trong ${Math.max(1, Math.round((Date.parse(log.finishedAt!) - Date.parse(log.startedAt)) / 6e4))} phút. Buổi sau app tự chỉnh độ khó theo kết quả hôm nay.` : 'Buổi này chưa có set nào nên không tính vào tuần.'}</p>
      <LogItems log={log} />
    </Screen>
  );
}

export function LogItems({ log }: { log: StrengthLog }) {
  return (
    <ul className="flex flex-col rounded-2xl border border-line bg-surface">
      {log.items.filter((i) => i.done.length).map((i) => (
        <li key={i.slot} className="flex justify-between gap-3 border-b border-[#22252a] px-4 py-3 text-sm last:border-0">
          <span className="font-semibold">{nameVi(i.slug)}</span>
          <span className="shrink-0 text-ink-2">{i.done.map((d) => d.n).join(', ')} {unit(i.slug)}{i.done.at(-1)!.kg ? ` · ${i.done.at(-1)!.kg} kg` : ''}</span>
        </li>
      ))}
    </ul>
  );
}
