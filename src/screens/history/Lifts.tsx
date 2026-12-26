import { LinkRow, listCard } from '../../components/LinkRow';
import { Stat } from '../../components/Stat';
import { TrendChart } from '../../components/TrendChart';
import { liftsOf, shortDate, type Lift } from '../../lib/history';
import { kgVi } from '../../lib/kg';
import { amount, isTimed, nameVi } from '../../lib/plan';
import { useData } from '../../lib/store';
import { Screen, TopBar, ghost } from '../../ui';

const CHART_MAX = 20;

/** Bài có ghi kg thì so theo kg, bỏ các buổi quên ghi; còn lại so theo số lần hoặc số giây. */
function track(slug: string, all: Lift[]) {
  const weighted = all.some((l) => l.best.kg);
  const lifts = weighted ? all.filter((l) => l.best.kg) : all;
  const unit = weighted ? 'kg' : isTimed(slug) ? 'giây' : 'lần';
  return { weighted, lifts, unit, value: (l: Lift) => (weighted ? l.best.kg! : l.best.n) };
}

/* ---------- #/progress: mức hiện tại của từng bài ---------- */
export function Lifts() {
  // bài mới tập lên trước
  const all = [...liftsOf(useData().strength)].map(([slug, l]) => ({ slug, ...track(slug, l) })).sort((a, b) => Date.parse(b.lifts.at(-1)!.at) - Date.parse(a.lifts.at(-1)!.at));
  const groups = [['Bài có tạ', all.filter((x) => x.weighted)], ['Bài không tạ', all.filter((x) => !x.weighted)]] as const;
  return (
    <Screen>
      <TopBar title="Mức tạ" back="#/me" />
      {all.length === 0 && <p className="py-8 text-center text-sm text-ink-3">Chưa có buổi nào. Tập xong buổi đầu là thấy kết quả ở đây.</p>}
      {groups.map(([title, list]) => list.length > 0 && (
        <section key={title} className="flex shrink-0 flex-col gap-2.5">
          <h2 className="text-[17px] font-bold">{title}</h2>
          <div className={listCard}>
            {list.map(({ slug, lifts, unit, value }) => {
              const last = lifts.at(-1)!;
              return <LinkRow key={slug} href={`#/progress/${slug}`} label={nameVi(slug)}
                value={<span className="text-[17px] font-bold whitespace-nowrap text-ink">{kgVi(value(last))} {unit}</span>}
                hint={lifts.length > 1 ? `Bắt đầu ${kgVi(value(lifts[0]))} ${unit}, gần nhất ${shortDate(last.at)}` : `Mới tập một buổi, ${shortDate(last.at)}`} />;
            })}
          </div>
        </section>
      ))}
    </Screen>
  );
}

/* ---------- #/progress/:slug: một bài qua các buổi ---------- */
export function LiftDetail({ slug }: { slug: string }) {
  const all = liftsOf(useData().strength).get(slug);
  if (!all) return <Screen><TopBar title="Mức tạ" back="#/progress" /><p className="py-8 text-center text-sm text-ink-3">Chưa có buổi nào tập bài này.</p></Screen>;
  const { weighted, lifts, unit, value } = track(slug, all);
  const top = lifts.reduce((a, b) => (value(b) > value(a) || (value(b) === value(a) && b.best.n > a.best.n) ? b : a));
  const diff = Math.round((value(lifts.at(-1)!) - value(lifts[0])) * 100) / 100;
  const label = weighted ? 'Mức tạ nặng nhất mỗi buổi (kg)' : `Set tốt nhất mỗi buổi (${unit})`;
  return (
    <Screen>
      <TopBar title={nameVi(slug)} back="#/progress" />
      <div className="grid shrink-0 grid-cols-2 gap-2.5">
        <Stat value={`${kgVi(value(top))} ${unit}`} label={weighted ? `nặng nhất, ${amount(slug, top.best.n)}` : 'nhiều nhất một set'} />
        <Stat value={`${diff > 0 ? '+' : ''}${kgVi(diff)} ${unit}`} label={`sau ${lifts.length} buổi`} />
      </div>
      {lifts.length > 1 && (
        <section className="flex shrink-0 flex-col gap-2 rounded-2xl bg-surface shadow-card p-3.5">
          <h2 className="text-sm font-semibold text-ink-2">{label}{lifts.length > CHART_MAX && `, ${CHART_MAX} buổi gần nhất`}</h2>
          <TrendChart label={label} unit={unit} points={lifts.slice(-CHART_MAX).map((l) => ({ at: shortDate(l.at), value: value(l) }))} />
        </section>
      )}
      <section className="flex shrink-0 flex-col gap-2.5">
        <h2 className="text-[17px] font-bold">Từng buổi</h2>
        <ul className={listCard}>
          {[...all].reverse().map((l) => (
            <li key={l.logId} className="flex gap-3 border-b border-surface-2 px-4 py-3 text-sm last:border-0">
              <span className="flex-1 font-semibold">{shortDate(l.at)}</span>
              <span className="text-right text-ink-2">{amount(slug, l.sets.map((d) => d.n).join(', '))}</span>
              {weighted && <span className="w-16 shrink-0 text-right font-bold">{l.best.kg ? `${kgVi(l.best.kg)} kg` : 'chưa ghi'}</span>}
            </li>
          ))}
        </ul>
      </section>
      <a href={`#/library/${slug}`} className={ghost + ' h-13 shrink-0'}>Xem cách tập bài này</a>
    </Screen>
  );
}
