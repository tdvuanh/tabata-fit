import { BUILT_IN, activeProgram, perWeek, type Program } from '../../lib/program';
import { LEVELS, type Level } from '../../lib/level';
import { useData } from '../../lib/store';
import { Icon, Screen, primary } from '../../ui';

export function ProgramMeta({ program: g }: { program: Program }) {
  const { profile } = useData();
  return <span className="text-[13px] text-ink-3">{profile || g.perWeek ? perWeek(g, profile ?? { equip: [], days: 3 }) : '2 hoặc 3'} buổi/tuần · {g.weeks} tuần{g.need && !profile?.equip.includes(g.need) && ' · nên có tạ tay'}</span>;
}

/* ---------- #/program: chọn giáo án ---------- */
export function ProgramList() {
  const { profile, programs } = useData();
  const active = profile && activeProgram(profile, programs).id;
  const card = (g: Program) => (
    <li key={g.id}>
      <a href={`#/program/${g.id}`} className={`flex flex-col gap-1 rounded-2xl border p-4 ${g.id === active ? 'border-work bg-work/10' : 'border-line bg-surface'}`}>
        {g.id === active && <span className="text-[13px] font-semibold text-work">Đang theo</span>}
        <span className="text-[17px] font-bold">{g.name}</span>
        {g.note && <span className="text-sm leading-relaxed text-ink-2">{g.note}</span>}
        <ProgramMeta program={g} />
      </a>
    </li>
  );
  return (
    <Screen nav="program">
      <div className="flex items-center justify-between">
        <h1 className="text-[26px] font-bold">Giáo án</h1>
        <a href="#/program-edit" aria-label="Soạn giáo án mới" className="flex size-11 items-center justify-center rounded-full bg-work text-white"><Icon name="plus" /></a>
      </div>
      <section className="flex flex-col gap-3 rounded-2xl bg-surface shadow-card p-4">
        <p className="text-sm leading-relaxed text-ink-2">Chưa biết chọn giáo án nào thì để app lên cho, theo mức, dụng cụ và số buổi bạn tập được.</p>
        <a href={profile?.level ? '#/pick' : '#/plan'} className={primary}>Lên giáo án cho tôi</a>
      </section>
      <section className="flex flex-col gap-2.5">
        <h2 className="font-bold">Của bạn</h2>
        {programs.length > 0 && <ul className="flex flex-col gap-2.5">{programs.map(card)}</ul>}
        <a href="#/program-edit" className="flex h-12 items-center justify-center gap-2 rounded-xl border border-dashed border-line-strong text-sm font-semibold text-work"><Icon name="plus" size={18} />Tự soạn giáo án</a>
      </section>
      {(Object.entries(LEVELS) as [Level, string][]).map(([level, label]) => (
        <section key={level} className="flex flex-col gap-2.5">
          <h2 className="font-bold">{label}</h2>
          <ul className="flex flex-col gap-2.5">{BUILT_IN.filter((g) => g.level === level).map(card)}</ul>
        </section>
      ))}
    </Screen>
  );
}
