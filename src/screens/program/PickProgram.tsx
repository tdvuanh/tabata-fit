import { useEffect, useState } from 'react';
import { BUILT_IN, activeProgram, type Program } from '../../lib/program';
import { actions, useData } from '../../lib/store';
import { Footer, Screen, TopBar, go, primary } from '../../ui';
import { ProgramMeta } from './ProgramList';

/* ---------- #/pick: người mới chọn giáo án ngay sau khi khai dụng cụ ---------- */
export function PickProgram() {
  const { profile, programs } = useData();
  const [id, setId] = useState(activeProgram(profile, programs).id);
  useEffect(() => { if (!profile) go('#/plan'); }, [profile]);
  if (!profile) return null;

  const option = (g: Program) => (
    <button key={g.id} aria-pressed={g.id === id} onClick={() => setId(g.id)}
      className={`flex flex-col gap-1 rounded-2xl border p-4 text-left ${g.id === id ? 'border-work bg-work/10' : 'border-line bg-surface'}`}>
      {g === BUILT_IN[0] && <span className="text-[13px] font-semibold text-work">Nên bắt đầu từ đây</span>}
      <span className="text-[17px] font-bold">{g.name}</span>
      <span className="text-sm leading-relaxed text-ink-2">{g.note}</span>
      <ProgramMeta program={g} />
    </button>
  );
  return (
    <Screen footer={
      <Footer>
        <button className={primary + ' w-full'} onClick={() => { actions.setProfile({ ...profile, program: id }); go('#/'); }}>Theo giáo án này</button>
      </Footer>}>
      <TopBar title="Chọn giáo án" back="#/plan" />
      <p className="text-sm leading-relaxed text-ink-2">Mới tập thì giữ nguyên lựa chọn đầu tiên rồi bấm nút bên dưới. Sau này đổi lúc nào cũng được trong tab Giáo án.</p>
      {BUILT_IN.filter((g) => !g.trained).map(option)}
      <h2 className="mt-2 text-[17px] font-bold">Đã tập đều một thời gian</h2>
      {BUILT_IN.filter((g) => g.trained).map(option)}
    </Screen>
  );
}
