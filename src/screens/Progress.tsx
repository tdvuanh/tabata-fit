import { useData } from '../lib/store';
import { amount, nameVi, setsDone, type SetDone } from '../lib/plan';
import { BUILT_IN, findProgram } from '../lib/program';
import { Screen, TopBar } from '../ui';
import { LogItems } from '../components/LogItems';

const day = (s: string) => new Date(s).toLocaleDateString('vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit' });
/** Set tốt nhất: tạ nặng hơn trước, bằng tạ thì nhiều lần hơn. */
const best = (d: SetDone[]) => d.reduce((a, b) => ((b.kg ?? 0) - (a.kg ?? 0) || b.n - a.n) > 0 ? b : a);
const show = (slug: string, d: SetDone) => `${amount(slug, d.n)}${d.kg ? ` × ${d.kg} kg` : ''}`;

/* ---------- #/progress ---------- */
export function Progress() {
  const { strength, programs } = useData();
  const logs = strength.filter((l) => setsDone(l) > 0);
  const byEx = new Map<string, SetDone[]>();
  for (const it of logs.flatMap((l) => l.items)) if (it.done.length) byEx.set(it.slug, [...(byEx.get(it.slug) ?? []), best(it.done)]);
  const grown = [...byEx].filter(([, d]) => d.length > 1);

  return (
    <Screen>
      <TopBar title="Tiến độ" back="#/" />
      {logs.length === 0 && <p className="py-8 text-center text-sm text-ink-3">Chưa có buổi nào. Tập xong buổi đầu là thấy kết quả ở đây.</p>}
      {grown.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="font-bold">Từ buổi đầu tới giờ</h2>
          <ul className="flex flex-col rounded-2xl border border-line bg-surface">
            {grown.map(([slug, d]) => (
              <li key={slug} className="flex flex-col gap-0.5 border-b border-surface-2 px-4 py-3 last:border-0">
                <span className="text-sm font-semibold">{nameVi(slug)}</span>
                <span className="text-[13px] text-ink-3">{show(slug, d[0])} → <span className="font-semibold text-work">{show(slug, d.at(-1)!)}</span></span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {logs.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="font-bold">{logs.length} buổi đã tập</h2>
          {logs.slice(-30).reverse().map((l) => (
            <div key={l.id} className="flex flex-col gap-1.5">
              <p className="text-[13px] text-ink-3">{day(l.startedAt)} · {findProgram(l.program ?? BUILT_IN[0].id, programs)?.name ?? 'Giáo án đã xoá'}, buổi {l.day} · {setsDone(l)} set</p>
              <LogItems log={l} />
            </div>
          ))}
        </section>
      )}
    </Screen>
  );
}
