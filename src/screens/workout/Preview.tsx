import { useState } from 'react';
import { ExerciseArt } from '../../components/ExerciseArt';
import { mark } from '../../lib/analytics';
import { unlockAudio } from '../../lib/audio';
import { itemLine, minutes, nameVi, type Item, type Profile, type StrengthLog } from '../../lib/plan';
import { buildWorkout, type Program } from '../../lib/program';
import { actions, getData, uid } from '../../lib/store';
import { Footer, Screen, TopBar, ghost, primary } from '../../ui';
import { Warmup } from './Warmup';

/** Buổi hôm nay có những bài nào, vì sao. Khởi động xong (hoặc bỏ qua) thì tạo buổi mới. */
export function Preview({ program, profile, logs }: { program: Program; profile: Profile; logs: StrengthLog[] }) {
  const [warming, setWarming] = useState(false);
  const { day, title, items } = buildWorkout(profile, logs, program);
  const start = () => {
    actions.saveStrength({ id: uid(), program: program.id, day, startedAt: new Date().toISOString(), items });
    mark('/bat-dau-tap');
  };
  if (warming) return <Warmup onDone={start} onExit={() => setWarming(false)} />;
  return (
    <Screen footer={
      <Footer className="flex flex-col gap-3">
        <button className={primary} onClick={() => { unlockAudio(); setWarming(true); }}>Khởi động rồi tập</button>
        <button className={ghost} onClick={() => { unlockAudio(); start(); }}>Đã khởi động, vào tập luôn</button>
      </Footer>}>
      <TopBar title={title ? `Buổi ${day}, ${title}` : `Buổi ${day}`} back="#/" />
      <p className="text-sm leading-relaxed text-ink-2">Chừng {minutes(items, getData().settings.restSec)} phút. Trước đó có 5 phút khởi động, làm theo mô hình là được.</p>
      <ul className="flex flex-col gap-2">{items.map((it) => <PreviewItem key={it.slot} item={it} />)}</ul>
    </Screen>
  );
}

function PreviewItem({ item }: { item: Item }) {
  return (
    <li>
      <a href={`#/library/${item.slug}`} className="flex items-center gap-3 rounded-2xl bg-surface shadow-card p-2 pr-3">
        <ExerciseArt slug={item.slug} play={false} className="size-15 shrink-0 rounded-xl bg-leaf text-ink" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="font-semibold">{nameVi(item.slug)}</span>
          <span className="text-[13px] text-ink-2">{itemLine(item)}</span>
          {item.why && <span className="text-xs text-ink-3">{item.why}</span>}
        </span>
      </a>
    </li>
  );
}
