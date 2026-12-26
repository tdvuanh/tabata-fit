import { useEffect, useState } from 'react';
import { LEVELS } from '../../lib/level';
import { nameVi, type Equip, type Profile } from '../../lib/plan';
import { BUILT_IN, dayItems, dayName, findProgram, recommend, type Program } from '../../lib/program';
import { actions, useData } from '../../lib/store';
import { Footer, Screen, TopBar, ghost, go, primary } from '../../ui';
import { ProgramMeta } from './ProgramList';

const EQUIP: Record<Equip, string> = { dumbbell: 'tạ đơn', band: 'dây kháng lực' };

/* ---------- #/pick: giáo án app lên theo mức, dụng cụ và số buổi đã khai ở #/plan ---------- */
export function PickProgram() {
  const { profile } = useData();
  useEffect(() => { if (!profile) go('#/plan'); }, [profile]);
  return profile ? <Options profile={profile} /> : null;
}

function Options({ profile }: { profile: Profile }) {
  const { level = 'beginner', equip, days } = profile;
  const best = recommend(profile);
  const current = findProgram(profile.program, useData().programs);
  const [id, setId] = useState(best.id);
  const others = BUILT_IN.filter((g) => g.level === level && g !== best);
  const option = (g: Program) => <Option key={g.id} program={g} profile={profile} on={g.id === id} onClick={() => setId(g.id)} />;

  return (
    <Screen footer={
      <Footer className="flex flex-col gap-2.5">
        <button className={primary} onClick={() => { actions.setProfile({ ...profile, program: id }); go('#/'); }}>Theo giáo án này</button>
        {current && current.id !== id && <button className={ghost} onClick={() => go('#/')}><span className="truncate">Giữ {current.name}</span></button>}
      </Footer>}>
      <TopBar title="Giáo án cho bạn" back="#/plan" />
      <p className="text-sm leading-relaxed text-ink-2">
        {LEVELS[level]}, {days} buổi một tuần, {equip.map((e) => EQUIP[e]).join(' và ') || 'không dụng cụ'}. <a href="#/plan" className="font-semibold text-work underline">Đổi</a>
      </p>
      <h2 className="text-[17px] font-bold">Hợp với bạn nhất</h2>
      {option(best)}
      <h2 className="mt-2 text-[17px] font-bold">Giáo án khác cùng mức</h2>
      {others.map(option)}
    </Screen>
  );
}

/** Đang chọn thì liệt kê luôn bài của từng buổi, để thấy app lên những gì. */
function Option({ program: g, profile, on, onClick }: { program: Program; profile: Profile; on: boolean; onClick: () => void }) {
  const { strength } = useData();
  return (
    <button aria-pressed={on} onClick={onClick} className={`flex flex-col gap-1 rounded-2xl border p-4 text-left ${on ? 'border-work bg-work/10' : 'border-line bg-surface'}`}>
      {g.id === profile.program && <span className="text-[13px] font-semibold text-work">Đang theo</span>}
      <span className="text-[17px] font-bold">{g.name}</span>
      <span className="text-sm leading-relaxed text-ink-2">{g.note}</span>
      <ProgramMeta program={g} />
      {on && g.days.map((d, i) => (
        <span key={i} className="mt-1.5 text-sm leading-relaxed text-ink-2">
          <span className="font-semibold text-ink">Buổi {dayName(i)}, {d.title.toLowerCase()}:</span> {dayItems(g, i, profile, strength).map((x) => nameVi(x.slug)).join(', ')}
        </span>
      ))}
    </button>
  );
}
