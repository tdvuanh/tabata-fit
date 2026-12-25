import { ExerciseArt } from '../../components/ExerciseArt';
import { unlockAudio } from '../../lib/audio';
import { itemLine, minutes, nameVi, type Item, type Profile, type StrengthLog } from '../../lib/plan';
import { buildWorkout, type Program } from '../../lib/program';
import { actions, uid } from '../../lib/store';
import { Footer, Screen, TopBar, primary } from '../../ui';

/** Buổi hôm nay có những bài nào, vì sao; bấm bắt đầu thì tạo buổi mới. */
export function Preview({ program, profile, logs }: { program: Program; profile: Profile; logs: StrengthLog[] }) {
  const { day, title, items } = buildWorkout(profile, logs, program);
  const start = () => {
    unlockAudio();
    actions.saveStrength({ id: uid(), program: program.id, day, startedAt: new Date().toISOString(), items });
  };
  return (
    <Screen footer={<Footer><button className={primary + ' w-full'} onClick={start}>Bắt đầu tập</button></Footer>}>
      <TopBar title={title ? `Buổi ${day}, ${title}` : `Buổi ${day}`} back="#/" />
      <p className="text-sm leading-relaxed text-ink-2">Chừng {minutes(items)} phút. Khởi động 5 phút trước: đi bộ tại chỗ, xoay vai, xoay hông, squat không tạ vài cái.</p>
      <ul className="flex flex-col gap-2">{items.map((it) => <PreviewItem key={it.slot} item={it} />)}</ul>
    </Screen>
  );
}

function PreviewItem({ item }: { item: Item }) {
  return (
    <li>
      <a href={`#/library/${item.slug}`} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-2 pr-3">
        <ExerciseArt slug={item.slug} play={false} className="size-15 shrink-0 rounded-xl bg-surface-2 text-ink" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="font-semibold">{nameVi(item.slug)}</span>
          <span className="text-[13px] text-ink-2">{itemLine(item)}</span>
          {item.why && <span className="text-xs text-ink-3">{item.why}</span>}
        </span>
      </a>
    </li>
  );
}
