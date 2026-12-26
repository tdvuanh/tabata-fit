import { useState } from 'react';
import { GUIDE } from '../lib/guide';
import { LEVELS, levelOf } from '../lib/level';
import { equipVi, getExercise, muscleVi } from '../lib/exercises';
import { GROUPS } from '../lib/timeline';
import { AddToSet } from '../components/AddToSet';
import { ArtCredit } from '../components/Credits';
import { ExerciseBrowser } from '../components/ExerciseBrowser';
import { ExerciseModel } from '../components/body/ExerciseModel';
import { Footer, Icon, Screen, TopBar, ghost, go } from '../ui';

/* ---------- #/library ---------- */
export function Library() {
  return (
    <Screen nav="explore">
      <TopBar title="Bài tập" back="#/explore" />
      <ExerciseBrowser onPick={(e) => go(`#/library/${e.slug}`)} />
      <ArtCredit />
    </Screen>
  );
}

/* ---------- #/library/:slug ---------- */
export function ExerciseDetail({ slug }: { slug: string }) {
  const e = getExercise(slug);
  const guide = GUIDE[slug];
  const [choose, setChoose] = useState(false);
  if (!e) {
    return (
      <Screen nav="explore">
        <TopBar title="Bài tập" back="#/library" />
        <p className="py-8 text-center text-sm text-ink-3">Không tìm thấy bài tập này.</p>
      </Screen>
    );
  }
  const rows: [string, string][] = [
    ['Mức độ', LEVELS[levelOf(slug)]],
    ['Nhóm', GROUPS[e.group]],
    ['Cơ chính', muscleVi(e.muscle)],
    ...(e.secondary.length ? [['Cơ phụ', e.secondary.map(muscleVi).join(', ')] as [string, string]] : []),
    ['Dụng cụ', equipVi(e.equipment)],
    ['Kiểu', e.timed ? 'Giữ tư thế / tính giờ' : 'Tính số lần'],
  ];
  return (
    <Screen footer={
      <Footer>
        <button className={ghost + ' w-full'} onClick={() => setChoose(true)}><Icon name="plus" />Thêm vào set Tabata</button>
      </Footer>}>
      <TopBar title="Bài tập" back="#/library" prev />
      <ExerciseModel exercise={e} className="h-[46vh] shrink-0" />
      <div>
        <p className="text-[11px] font-bold tracking-wide text-work uppercase">{GROUPS[e.group]}</p>
        <h1 className="text-[26px] leading-tight font-bold">{guide?.vi ?? e.name}</h1>
        {guide && <p className="text-sm text-ink-3">{e.name}</p>}
      </div>
      {guide && (
        <ol className="flex list-decimal flex-col gap-1.5 pl-5 text-[15px] leading-relaxed text-ink-2">
          {guide.how.map((h) => <li key={h}>{h}</li>)}
        </ol>
      )}
      <dl className="flex shrink-0 flex-col rounded-2xl bg-surface shadow-card">
        {rows.map(([k, v]) => (
          <div key={k} className="flex gap-3 border-b border-surface-2 px-4 py-3 last:border-0">
            <dt className="w-20 shrink-0 text-sm text-ink-3">{k}</dt>
            <dd className="text-sm font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
      <ArtCredit />
      {choose && <AddToSet ex={e} onClose={() => setChoose(false)} />}
    </Screen>
  );
}
