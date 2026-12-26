import { useState } from 'react';
import { doneLogs, recordsOf } from '../../lib/history';
import { useData } from '../../lib/store';
import { Screen, TopBar } from '../../ui';
import { MonthGrid } from './MonthGrid';
import { SessionCard, TabataCard } from './SessionCard';

const monthOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);

/* ---------- #/history: các buổi đã tập, xem theo tháng ---------- */
export function History() {
  const { strength, logs } = useData();
  const done = doneLogs(strength);
  const records = recordsOf(done);
  const all = [...done.map((s) => ({ at: s.startedAt, strength: s, tabata: undefined })), ...logs.map((t) => ({ at: t.startedAt, strength: undefined, tabata: t }))]
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  // mở vào tháng có buổi gần nhất, để đầu tháng mới không thấy trang trống
  const [month, setMonth] = useState(() => monthOf(all.length ? new Date(all[0].at) : new Date()));
  const shown = all.filter((x) => monthOf(new Date(x.at)).getTime() === month.getTime());

  return (
    <Screen>
      <TopBar title="Buổi tập" back="#/me" />
      {all.length === 0 ? <p className="py-8 text-center text-sm text-ink-3">Chưa có buổi nào. Tập xong buổi đầu là thấy kết quả ở đây.</p> : (
        <>
          <MonthGrid month={month} count={shown.length} days={new Set(shown.map((x) => new Date(x.at).getDate()))} first={monthOf(new Date(all.at(-1)!.at))}
            onMove={(by) => setMonth(new Date(month.getFullYear(), month.getMonth() + by, 1))} />
          <div className="flex flex-col gap-2.5">
            {shown.length === 0 && <p className="py-6 text-center text-sm text-ink-3">Tháng này không có buổi nào.</p>}
            {shown.map((x) => (x.strength
              ? <SessionCard key={x.strength.id} log={x.strength} records={records.get(x.strength.id)} open={x === all[0]} />
              : <TabataCard key={x.tabata.id} log={x.tabata} />))}
          </div>
        </>
      )}
    </Screen>
  );
}
