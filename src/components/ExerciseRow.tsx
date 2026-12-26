import type { ReactNode } from 'react';
import { GUIDE } from '../lib/guide';
import { LEVELS, levelOf } from '../lib/level';
import { equipVi, muscleVi, type Exercise } from '../lib/exercises';
import { Icon } from '../ui';
import { ExerciseArt } from './ExerciseArt';

const sub = (e: Exercise) => `${muscleVi(e.muscle)} · ${equipVi(e.equipment)}`;

export function ExerciseRow({ e, onClick, right }: { e: Exercise; onClick: () => void; right?: ReactNode }) {
  const vi = GUIDE[e.slug]?.vi;
  return (
    <li className="[contain-intrinsic-size:auto_76px] [content-visibility:auto]">
      <button onClick={onClick} className="flex w-full items-center gap-3 rounded-2xl bg-surface shadow-card p-2 pr-3 text-left">
        <ExerciseArt slug={e.slug} play={false} className="size-15 shrink-0 rounded-xl bg-leaf text-ink" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-semibold">{vi ?? e.name}</span>
          <span className="truncate text-xs text-ink-3"><span className="font-semibold text-ink-2">{LEVELS[levelOf(e.slug)]}</span> · {vi ? `${e.name} · ` : ''}{sub(e)}</span>
        </span>
        {right || <span className="rotate-180 text-ink-3"><Icon name="back" size={18} /></span>}
      </button>
    </li>
  );
}
