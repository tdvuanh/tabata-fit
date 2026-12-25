import { useEffect, useState } from 'react';
import { useBodyViewer } from '../../hooks/useBodyViewer';
import type { Exercise } from '../../lib/exercises';
import { ExerciseArt } from '../ExerciseArt';
import { BodyStage, stagePill } from './BodyStage';

/** Mô hình 3D tập một bài, cơ chính tô đỏ, cơ phụ tô cam. Máy không chạy được 3D thì hiện hình vẽ. */
export function ExerciseModel({ exercise, art = exercise.slug, className }: { exercise: Exercise; art?: string; className?: string }) {
  const state = useBodyViewer();
  const viewer = state.status === 'ready' ? state.viewer : null;
  const [playing, setPlaying] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => viewer?.show(exercise), [viewer, exercise]);
  useEffect(() => viewer?.setPlaying(playing), [viewer, playing]);
  const drawing = <ExerciseArt slug={art} className="size-full text-ink" />;
  return (
    <BodyStage
      state={state} scroll className={className} label={`Mô hình 3D tập ${exercise.name}`}
      poster={drawing} fallback={drawing}
      legend={<Legend helpers={exercise.secondary.length > 0} />}
      actions={viewer?.hasMotion(exercise) && <button className={stagePill(true)} onClick={() => setPlaying(!playing)}>{playing ? 'Dừng' : 'Chạy'}</button>}
    />
  );
}

function Legend({ helpers }: { helpers: boolean }) {
  return (
    <p className="pointer-events-none absolute top-3 left-4 flex gap-3 text-xs text-ink-2">
      <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-[#f0483f]" />Cơ chính</span>
      {helpers && <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-[#ffa63d]" />Cơ phụ</span>}
    </p>
  );
}
