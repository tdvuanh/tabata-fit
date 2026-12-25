import { useState } from 'react';
import { MAX_DAYS, dayName, emptyProgram, findProgram, isBuiltIn, toCustom, type Program, type ProgramDay } from '../../lib/program';
import { actions, getData, uid } from '../../lib/store';
import { Footer, Icon, Screen, Stepper, TopBar, field, go, primary } from '../../ui';
import { DayEditor } from './DayEditor';

function open(id?: string): Program {
  const { programs, profile, strength } = getData();
  const g = findProgram(id, programs);
  if (!g) return emptyProgram(uid());
  return isBuiltIn(g.id) ? toCustom(g, uid(), profile ?? { equip: [], days: 3 }, strength) : g;
}

/* ---------- #/program-edit: soạn mới, sửa, hoặc lấy giáo án có sẵn rồi sửa ---------- */
export function ProgramEditor({ id }: { id?: string }) {
  const [g, setG] = useState(() => open(id));
  const setDay = (i: number, d: ProgramDay) => setG({ ...g, days: g.days.map((x, k) => (k === i ? d : x)) });
  const days = g.days.filter((d) => d.moves.length);
  const back = id ? `#/program/${id}` : '#/program';
  const save = () => {
    actions.saveProgram({ ...g, name: g.name.trim() || 'Giáo án của tôi', days });
    go(`#/program/${g.id}`);
  };

  return (
    <Screen footer={
      <Footer>
        <button className={primary + ' w-full disabled:opacity-40'} disabled={!days.length} onClick={save}>{days.length ? 'Lưu giáo án' : 'Thêm ít nhất một bài để lưu'}</button>
      </Footer>}>
      <TopBar title={id && !isBuiltIn(id) ? 'Sửa giáo án' : 'Soạn giáo án'} back={back} />
      <label className="flex flex-col gap-1.5 text-xs text-ink-3">Tên giáo án
        <input className={field + ' font-semibold'} value={g.name} placeholder="Ví dụ: Chân và mông 6 tuần" onChange={(e) => setG({ ...g, name: e.target.value })} />
      </label>
      <div className="grid grid-cols-2 gap-2.5">
        <Stepper label="Số tuần" value={g.weeks} min={1} max={24} onChange={(weeks) => setG({ ...g, weeks })} dot="var(--color-ink)" />
        <Stepper label="Buổi mỗi tuần" value={g.perWeek ?? 3} min={1} max={6} onChange={(perWeek) => setG({ ...g, perWeek })} dot="var(--color-work)" />
      </div>
      {g.days.map((d, i) => (
        <DayEditor key={i} name={dayName(i)} day={d} onChange={(x) => setDay(i, x)}
          onRemove={g.days.length > 1 ? () => setG({ ...g, days: g.days.filter((_, k) => k !== i) }) : undefined} />
      ))}
      {g.days.length < MAX_DAYS && (
        <button className="flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl border border-line text-sm font-semibold" onClick={() => setG({ ...g, days: [...g.days, { title: '', moves: [] }] })}>
          <Icon name="plus" size={18} />Thêm buổi {dayName(g.days.length)}
        </button>
      )}
    </Screen>
  );
}
