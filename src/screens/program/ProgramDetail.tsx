import { ExerciseArt } from '../../components/ExerciseArt';
import { itemLine, minutes, nameVi, type Item, type Profile } from '../../lib/plan';
import { LEVELS, isAbove, nextLevel } from '../../lib/level';
import { activeProgram, dayItems, dayName, findProgram, isBuiltIn, perWeek, progress, type Program } from '../../lib/program';
import { actions, useData } from '../../lib/store';
import { Footer, Icon, Screen, TopBar, go, primary } from '../../ui';

/* ---------- #/program/:id: cả giáo án, từng buổi từng bài ---------- */
export function ProgramDetail({ id }: { id: string }) {
  const { profile, programs, strength } = useData();
  const program = findProgram(id, programs);
  if (!program) return <Screen><TopBar title="Giáo án" back="#/program" /><p className="py-8 text-center text-sm text-ink-3">Không tìm thấy giáo án này.</p></Screen>;

  // chưa khai gì thì xem thử theo đúng mức của giáo án
  const p: Profile = profile ?? { level: program.level, equip: [], days: program.perWeek ?? 3 };
  const builtIn = isBuiltIn(id);
  const active = !!profile && activeProgram(profile, programs).id === id;
  const choose = () => {
    actions.setProfile({ ...p, program: id });
    // chưa khai dụng cụ thì hỏi trước, bài tự chọn cần biết nhà có gì
    go(profile || !builtIn ? '#/' : '#/plan');
  };
  const remove = () => {
    if (!confirm(`Xoá "${program.name}"? Các buổi đã tập vẫn còn trong Tiến độ.`)) return;
    actions.deleteProgram(id);
    go('#/program');
  };

  return (
    <Screen footer={
      <Footer>
        {active ? <a href="#/workout" className={primary}>Vào tập</a> : <button className={primary + ' w-full'} onClick={choose}>Theo giáo án này</button>}
      </Footer>}>
      <TopBar title="Giáo án" back="#/program" />
      <div className="flex flex-col gap-1.5">
        <h2 className="tracking-tight text-[26px] leading-tight font-bold">{program.name}</h2>
        {program.note && <p className="text-sm leading-relaxed text-ink-2">{program.note}</p>}
        <p className="text-[13px] text-ink-3">{program.level && `${LEVELS[program.level]} · `}{program.weeks} tuần · {perWeek(program, p)} buổi/tuần</p>
      </div>
      {program.level && p.level && isAbove(program.level, p.level) && (
        <p className="rounded-2xl bg-surface shadow-card p-4 text-sm leading-relaxed text-ink-2">
          Giáo án này dành cho mức {LEVELS[program.level]}, tập nhiều hơn mức {LEVELS[p.level]} bạn đã chọn. Từng bài vẫn được chọn theo mức của bạn.
        </p>
      )}
      {program.need && !p.equip.includes(program.need) && (
        <p className="rounded-2xl bg-surface shadow-card p-4 text-sm leading-relaxed text-ink-2">
          Giáo án này nên có tạ tay. Chưa có thì app thay bằng bài tay không, mỗi buổi ít bài hơn.
          {profile && <> Nhà có tạ rồi thì <a href="#/plan" className="font-semibold text-work underline">chọn lại dụng cụ</a>.</>}
        </p>
      )}
      <Weeks program={program} profile={p} active={active} />
      {program.days.map((d, i) => <DayCard key={i} name={dayName(i)} title={d.title} items={dayItems(program, i, p, strength)} />)}
      <a href={`#/program-edit/${id}`} className="flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl border border-line text-sm font-semibold"><Icon name="edit" size={18} />{builtIn ? 'Lấy bản này rồi sửa' : 'Sửa giáo án'}</a>
      {!builtIn && <button className="flex h-11 shrink-0 items-center justify-center gap-2 text-sm font-semibold text-danger" onClick={remove}><Icon name="trash" size={18} />Xoá giáo án</button>}
    </Screen>
  );
}

function Weeks({ program, profile, active }: { program: Program; profile: Profile; active: boolean }) {
  const { done, total, week, over } = progress(program, profile, useData().strength);
  const per = perWeek(program, profile);
  const up = profile.level && nextLevel(profile.level);
  return (
    <section className="flex flex-col gap-2 rounded-2xl bg-surface shadow-card p-4">
      {(active || done > 0) && (
        <>
          <p className="font-semibold">{over ? `Đã xong ${program.weeks} tuần` : `Tuần ${week}/${program.weeks}`}<span className="font-normal text-ink-3"> · {done}/{total} buổi</span></p>
          <div className="flex gap-1" aria-hidden="true">
            {Array.from({ length: program.weeks }, (_, i) => (
              <span key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                <span className="block h-full bg-work" style={{ width: `${Math.max(0, Math.min(1, done / per - i)) * 100}%` }} />
              </span>
            ))}
          </div>
          {over && <p className="text-sm text-ink-2">Tập tiếp thì mức vẫn tăng như cũ, hoặc <a href="#/plan" className="font-semibold text-work underline">lên giáo án mới</a>{up && `, thấy dễ rồi thì chọn mức ${LEVELS[up]}`}.</p>}
        </>
      )}
      <p className="text-sm leading-relaxed text-ink-2">
        {program.sets && program.sets[0] !== program.sets[1] && `Tuần 1 và 2 tập ${program.sets[0]} set mỗi bài, từ tuần 3 tập ${program.sets[1]} set. `}
        {program.days.length > 1 && `Tập lần lượt buổi ${program.days.map((_, i) => dayName(i)).join(', ')} rồi quay lại. `}
        Làm dư số lần thì buổi sau app tăng mức, quá nặng thì giảm.
      </p>
    </section>
  );
}

function DayCard({ name, title, items }: { name: string; title: string; items: Item[] }) {
  const { settings } = useData();
  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <h3 className="font-bold">Buổi {name}{title && `, ${title.toLowerCase()}`}</h3>
        <span className="text-[13px] text-ink-3">{items.length} bài · chừng {minutes(items, settings.restSec)} phút</span>
      </div>
      <ul className="flex flex-col rounded-2xl bg-surface shadow-card">
        {items.map((it) => (
          <li key={it.slot} className="border-b border-surface-2 last:border-0">
            <a href={`#/library/${it.slug}`} className="flex items-center gap-3 p-2 pr-3">
              <ExerciseArt slug={it.slug} play={false} className="size-12 shrink-0 rounded-xl bg-leaf text-ink" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-semibold">{nameVi(it.slug)}</span>
                <span className="text-[13px] text-ink-2">{itemLine(it)}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
