import { useState } from 'react';
import { ExerciseArt } from '../../components/ExerciseArt';
import { ExercisePicker } from '../../components/ExercisePicker';
import { getExercise } from '../../lib/exercises';
import { isTimed, nameVi, sideNote } from '../../lib/plan';
import { newMove, type ProgramDay } from '../../lib/program';
import { Icon, Stepper, field } from '../../ui';

type OwnMove = ReturnType<typeof newMove>;

/** Một buổi trong giáo án tự soạn: tên buổi, các bài, số set và số lần. */
export function DayEditor({ name, day, onChange, onRemove }: { name: string; day: ProgramDay; onChange: (d: ProgramDay) => void; onRemove?: () => void }) {
  const [picking, setPicking] = useState(false);
  const moves = day.moves.filter((m) => 'slug' in m);
  const setMoves = (next: OwnMove[]) => onChange({ ...day, moves: next });
  const swap = (i: number) => setMoves(moves.map((m, k) => (k === i - 1 ? moves[i] : k === i ? moves[i - 1] : m)));

  return (
    <section className="flex flex-col gap-2.5">
      <div className="flex items-center gap-2.5">
        <h2 className="shrink-0 font-bold">Buổi {name}</h2>
        <input aria-label={`Tên buổi ${name}`} className={field} value={day.title} placeholder="Đặt tên, ví dụ: Chân" onChange={(e) => onChange({ ...day, title: e.target.value })} />
        {onRemove && <button aria-label={`Xoá buổi ${name}`} className="flex size-11 shrink-0 items-center justify-center text-ink-3" onClick={() => { if (!moves.length || confirm(`Xoá buổi ${name}?`)) onRemove(); }}><Icon name="trash" size={18} /></button>}
      </div>
      {moves.length > 0 && (
        <ul className="flex flex-col gap-2.5">
          {moves.map((m, i) => (
            <MoveEditor key={`${i} ${m.slug}`} move={m} onChange={(x) => setMoves(moves.map((y, k) => (k === i ? x : y)))}
              onUp={i ? () => swap(i) : undefined} onRemove={() => setMoves(moves.filter((_, k) => k !== i))} />
          ))}
        </ul>
      )}
      <button className="flex h-12 items-center justify-center gap-2 rounded-xl border border-dashed border-line-strong text-sm font-semibold text-work" onClick={() => setPicking(true)}>
        <Icon name="dumbbell" size={18} />Thêm bài vào buổi {name}
      </button>
      {picking && <ExercisePicker moves={moves.map((m) => getExercise(m.slug)!.name)} onAdd={(e) => setMoves([...moves, newMove(e.slug)])} onClose={() => setPicking(false)} />}
    </section>
  );
}

function MoveEditor({ move, onChange, onUp, onRemove }: { move: OwnMove; onChange: (m: OwnMove) => void; onUp?: () => void; onRemove: () => void }) {
  const name = nameVi(move.slug), timed = isTimed(move.slug);
  const btn = 'flex size-11 shrink-0 items-center justify-center text-ink-3';
  return (
    <li className="flex flex-col gap-2 rounded-2xl border border-line bg-surface p-2">
      <div className="flex items-center gap-3">
        <ExerciseArt slug={move.slug} play={false} className="size-12 shrink-0 rounded-xl bg-surface-2 text-ink" />
        <span className="min-w-0 flex-1 font-semibold">{name}</span>
        {onUp && <button aria-label={`Đưa ${name} lên trên`} className={btn} onClick={onUp}><span className="rotate-90"><Icon name="back" size={18} /></span></button>}
        <button aria-label={`Bỏ ${name}`} className={btn} onClick={onRemove}><Icon name="close" size={16} /></button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Stepper label="Số set" value={move.sets} min={1} max={8} onChange={(sets) => onChange({ ...move, sets })} dot="var(--color-ink)" />
        <Stepper label={`${timed ? 'Số giây' : 'Số lần'}${sideNote(move.slug)}`} value={move.target} min={timed ? 5 : 1} max={timed ? 180 : 50} step={timed ? 5 : 1}
          onChange={(target) => onChange({ ...move, target })} dot="var(--color-work)" />
      </div>
    </li>
  );
}
