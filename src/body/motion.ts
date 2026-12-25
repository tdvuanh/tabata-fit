import { POSES, type Move } from './moves.js';
import { BARBELL_POSES } from './barbell';
import { MACHINE_POSES } from './machine';
import { WARMUP_POSES } from './warmup';
import { between, type Pose, type Rig, type Solved } from './rig.js';

const ALL: Record<string, Move | undefined> = { ...POSES, ...WARMUP_POSES, ...BARBELL_POSES, ...MACHINE_POSES };
const REST: Pose = { p: [0, 0.8603, -0.0049], l: { G: [0, 0, 0], O: 0 }, a: { U: [0, 0, 0], F: 2, t: 75, g: 0.15 } };

/** Bài giữ yên tư thế thì chỉ có một mốc, không có gì để chạy. */
export const hasMotion = (slug: string) => (ALL[slug]?.k.length ?? 0) > 1;

export function solve(rig: Rig, pose: Pose): Solved {
  const raw = rig.solve(pose);
  return { bones: Object.fromEntries(Object.keys(rig.p).map((k) => [k, raw[k]])), pt: raw.pt, grip: raw.grip, axis: raw.axis, dir: raw.dir };
}

/** Nhịp trong một chặng: chậm ở hai đầu, chạy đều khi đi thẳng qua mốc giữa. */
function ease(mv: Move, leg: number, legs: number, t: number) {
  if (!(mv.m ?? (legs === 2 && !mv.c))) return 0.5 - 0.5 * Math.cos(Math.PI * t);
  if (mv.c || (leg && leg < legs - 1)) return t;
  return leg ? Math.sin((Math.PI / 2) * t) : 1 - Math.cos((Math.PI / 2) * t);
}

/** Động tác đang chạy: các mốc tư thế của một bài và vị trí hiện tại trong đó. */
export class Motion {
  playing = false;
  get running() { return this.playing && !!this.move && this.move.k.length > 1; }
  /** giây đã chạy từ đầu động tác */
  clock = 0;
  move: Move | null = null;
  private amount = 0;
  private rig: Rig;

  constructor(rig: Rig) { this.rig = rig; }

  set(slug: string | undefined) {
    this.move = (slug && ALL[slug]) || null;
    this.clock = this.amount = 0;
  }

  /** Đi từ mốc đầu tới mốc cuối, dừng một nhịp rồi quay về; bài vòng (c) thì chạy tiếp từ đầu. */
  advance(dt: number) {
    if (!this.move) return;
    const { k, d = 1.3, c } = this.move;
    const length = (k.length - 1) * d, hold = d < 0.8 ? 0 : 0.35;
    this.clock += dt;
    const x = this.clock % (c ? length : 2 * (length + hold));
    this.amount = x < length ? x / length : x < length + hold ? 1 : x < 2 * length + hold ? 1 - (x - length - hold) / length : 0;
  }

  /** Tư thế ở một điểm của động tác, 0 là mốc đầu, 1 là mốc cuối. travel: người đã đi tới bao xa, khung nhìn đi theo. */
  sample(amount = this.amount): { pose: Solved; travel: number } {
    const mv = this.move;
    if (!mv) return { pose: solve(this.rig, REST), travel: 0 };
    const legs = mv.k.length - 1;
    if (!legs) return { pose: solve(this.rig, between(mv.k[0], mv.k[0], 0)), travel: 0 };
    const u = Math.min(legs - 1e-6, amount * legs), leg = Math.floor(u);
    const raw = between(mv.k[leg], mv.k[leg + 1], ease(mv, leg, legs, u - leg), mv.sl);
    const pose = solve(this.rig, raw);
    const travel = mv.tr ? raw.p[2] : 0;
    if (travel) for (const b of Object.values(pose.bones)) b.o.z -= travel;
    return { pose, travel };
  }
}
