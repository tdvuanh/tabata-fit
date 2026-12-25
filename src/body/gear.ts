import { BoxGeometry, CylinderGeometry, DirectionalLight, Group, HemisphereLight, Mesh, MeshLambertMaterial, Quaternion, Scene, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { color } from './color';
import type { GearSpec } from './moves.js';
import type { Solved } from './rig.js';

type V3 = [number, number, number];
interface Frame { pose: Solved; travel: number; clock: number }
type Update = (f: Frame) => void;

const RAD = Math.PI / 180;
const SHAPE = { box: new BoxGeometry(1, 1, 1), cyl: new CylinderGeometry(1, 1, 1, 24), ball: new SphereGeometry(1, 40, 24), ring: new TorusGeometry(0.045, 0.012, 10, 24) };
const paint = (hex: number) => new MeshLambertMaterial({ color: color(hex) });
const MATERIAL = { iron: paint(0x39424a), pad: paint(0x2b3a42), wood: paint(0xb9c7c5), band: paint(0xf2c230), ball: paint(0x6fb7c9) };
const v = (x: number, y: number, z: number) => new Vector3(x, y, z);
const UP = v(0, 1, 0);
const PLATE = 0.19, BAR_HALF = 0.72;

/** Chỗ buộc dây trên người: tay, giữa hai tay, khuỷu, cổ chân, trên gối. */
const ANCHOR: Record<string, (p: Solved) => Vector3> = {
  hl: (p) => p.grip(''),
  hr: (p) => p.grip('r'),
  mid: (p) => midGrip(p),
  El: (p) => p.bones.F.o,
  Er: (p) => p.bones.Fr.o,
  Al: (p) => p.bones.O.o,
  Ar: (p) => p.bones.Or.o,
  Kl: (p) => p.bones.G.o.clone().lerp(p.bones.S.o, 0.82),
  Kr: (p) => p.bones.Gr.o.clone().lerp(p.bones.Sr.o, 0.82),
};
const midGrip = (p: Solved) => p.grip('').add(p.grip('r')).multiplyScalar(0.5);
const barDir = (p: Solved) => p.grip('').sub(p.grip('r')).normalize();
const gripDir = (p: Solved) => p.dir('').add(p.dir('r')).normalize();

/** Bộ dựng khối vào một nhóm; mỗi dụng cụ chỉ cần biết các hàm này. */
function builder(group: Group) {
  const add = (shape: keyof typeof SHAPE, material: keyof typeof MATERIAL, scale?: V3) => {
    const o = new Mesh(SHAPE[shape], MATERIAL[material]);
    if (scale) o.scale.set(...scale);
    group.add(o);
    return o;
  };
  /** Thanh tròn nối hai điểm. */
  const rod = (material: keyof typeof MATERIAL, radius: number) => {
    const o = add('cyl', material);
    return (a: Vector3, b: Vector3) => {
      const d = b.clone().sub(a), len = d.length() || 1e-4;
      o.position.copy(a).addScaledVector(d, 0.5);
      o.scale.set(radius, len, radius);
      o.quaternion.setFromUnitVectors(UP, d.divideScalar(len));
    };
  };
  const dumbbell = () => {
    const handle = rod('iron', 0.014), left = rod('iron', 0.047), right = rod('iron', 0.047);
    return (center: Vector3, dir: Vector3) => {
      const at = (t: number) => center.clone().addScaledVector(dir, t);
      handle(at(-0.08), at(0.08));
      left(at(0.055), at(0.12));
      right(at(-0.055), at(-0.12));
    };
  };
  /** Bánh tạ lồng vào đòn, từ `from` tới `to` dọc theo đòn. */
  const plate = (radius: number) => {
    const disc = rod('iron', radius), hub = rod('wood', 0.03);
    return (center: Vector3, dir: Vector3, from: number, to: number) => {
      const at = (t: number) => center.clone().addScaledVector(dir, t);
      disc(at(from), at(to));
      hub(at(from - Math.sign(to) * 0.012), at(to + Math.sign(to) * 0.012));
    };
  };
  return { add, rod, dumbbell, plate };
}
type Build = ReturnType<typeof builder>;
// tham số đến từ moves.js, mỗi loại dụng cụ một kiểu
type Maker = (b: Build, ...args: any[]) => Update | void;

/** Thanh hoặc dây nối hai chỗ, mỗi chỗ là một điểm trên người hoặc trong phòng. */
function join(piece: (a: Vector3, b: Vector3) => void, from: string | V3, to: string | V3): Update {
  const anchor = (k: string | V3) => (Array.isArray(k) ? () => v(...k) : ANCHOR[k]);
  const a = anchor(from), b = anchor(to);
  return ({ pose }) => piece(a(pose), b(pose));
}

/** Đệm gắn vào một đoạn thân: mỗi khối là [x, y, z, rộng, cao, dày] tính lúc đứng thẳng. */
const worn = (bone: 'T' | 'P', blocks: number[][]): Maker => ({ add }) => {
  const pads = blocks.map(([x, y, z, ...size]) => ({ at: v(x, y, z), pad: add('box', 'pad', size as V3) }));
  return ({ pose }) => pads.forEach(({ at, pad }) => {
    pad.position.copy(pose.pt(bone, at));
    pad.quaternion.copy(pose.bones[bone].q);
  });
};

/** Thêm dụng cụ mới: thêm một mục ở đây rồi gọi tên nó trong moves.js. */
const MAKERS: Record<string, Maker> = {
  // ---- cầm tay
  db({ dumbbell }) {
    const left = dumbbell(), right = dumbbell();
    return ({ pose }) => {
      left(pose.grip(''), pose.axis(''));
      right(pose.grip('r'), pose.axis('r'));
    };
  },
  dbl({ dumbbell }) {
    const bell = dumbbell();
    return ({ pose }) => bell(pose.grip(''), pose.axis(''));
  },
  one({ dumbbell }, upright?: number) {
    const bell = dumbbell();
    return ({ pose }) => bell(midGrip(pose), upright ? UP.clone().applyQuaternion(pose.bones.T.q) : gripDir(pose));
  },
  barbell({ rod, plate }) {
    const bar = rod('wood', 0.014), left = plate(PLATE), right = plate(PLATE);
    return ({ pose }) => {
      const c = midGrip(pose), d = barDir(pose);
      bar(c.clone().addScaledVector(d, -BAR_HALF), c.clone().addScaledVector(d, BAR_HALF));
      left(c, d, 0.58, 0.64);
      right(c, d, -0.58, -0.64);
    };
  },
  /** Đòn EZ: ngắn, chỗ cầm gấp khúc. */
  ezbar({ rod, plate }) {
    const bends = [-0.55, -0.24, -0.16, -0.07, 0.07, 0.16, 0.24, 0.55], drop = [0, 0, 0.035, 0, 0, 0.035, 0, 0];
    const pieces = bends.slice(1).map(() => rod('wood', 0.013)), left = plate(0.12), right = plate(0.12);
    return ({ pose }) => {
      const d = barDir(pose), g = gripDir(pose), c = midGrip(pose).addScaledVector(g, -0.0175);
      const at = (i: number) => c.clone().addScaledVector(d, bends[i]).addScaledVector(g, drop[i]);
      pieces.forEach((piece, i) => piece(at(i), at(i + 1)));
      left(c, d, 0.42, 0.48);
      right(c, d, -0.42, -0.48);
    };
  },
  /** Đòn lục giác: người đứng trong khung, tay cầm hai bên. */
  trapbar({ rod, plate }) {
    const frame = Array.from({ length: 6 }, () => rod('wood', 0.014)), handles = [rod('iron', 0.014), rod('iron', 0.014)];
    const sleeves = [rod('wood', 0.016), rod('wood', 0.016)], left = plate(PLATE), right = plate(PLATE);
    return ({ pose }) => {
      const c = midGrip(pose), X = v(1, 0, 0), x = Math.abs(pose.grip('').x);
      const p = (a: number, b: number) => c.clone().add(v(a, 0, b));
      const ring = [p(0.45, 0), p(x, 0.32), p(-x, 0.32), p(-0.45, 0), p(-x, -0.32), p(x, -0.32)];
      frame.forEach((side, i) => side(ring[i], ring[(i + 1) % 6]));
      [1, -1].forEach((s, i) => {
        handles[i](p(s * x, -0.32), p(s * x, 0.32));
        sleeves[i](p(s * 0.45, 0), p(s * BAR_HALF, 0));
      });
      left(c, X, 0.56, 0.62);
      right(c, X, -0.56, -0.62);
    };
  },
  /** Một đầu đòn tì xuống sàn cách người z mét, đầu kia có bánh tạ và nằm trong tay. hand: chỉ tay trái; ahead: bánh tạ nằm quá tay cầm. */
  landmine({ add, rod, plate }, z: number, hand?: number, ahead?: number) {
    const bar = rod('wood', 0.014), weight = plate(0.14), base = add('box', 'iron', [0.16, 0.04, 0.16]);
    return ({ pose }) => {
      const end = hand ? pose.grip('') : midGrip(pose), pivot = v(hand ? end.x : 0, 0.04, z);
      const d = end.clone().sub(pivot).normalize();
      bar(pivot, end.clone().addScaledVector(d, ahead ? 0.36 : 0.06));
      if (ahead) weight(end, d, 0.22, 0.3);
      else weight(end, d, -0.2, -0.15);
      base.position.copy(pivot).setY(0.02);
    };
  },
  kb({ add }) {
    const ball = add('ball', 'iron', [0.085, 0.085, 0.085]), handle = add('ring', 'iron');
    return ({ pose }) => {
      const c = midGrip(pose), d = gripDir(pose);
      handle.position.copy(c).addScaledVector(d, 0.02);
      handle.quaternion.setFromUnitVectors(UP, d);
      ball.position.copy(c).addScaledVector(d, 0.13);
    };
  },
  wheel({ rod }) {
    const wheel = rod('iron', 0.12), handle = rod('iron', 0.014);
    return ({ pose }) => {
      const { y, z } = midGrip(pose);
      handle(v(-0.2, y, z), v(0.2, y, z));
      wheel(v(-0.03, y, z), v(0.03, y, z));
    };
  },
  rope({ rod }) {
    const n = 18, pieces = Array.from({ length: n }, () => rod('band', 0.006));
    return ({ pose, clock }) => {
      const a = pose.grip(''), b = pose.grip('r'), turn = (clock / 0.5) * Math.PI * 2;
      const at = (i: number) => {
        const t = i / n, s = Math.sin(Math.PI * t) ** 0.6;
        return a.clone().lerp(b, t).add(v(Math.cos(Math.PI * t) * 0.12 * s, -Math.cos(turn) * s * 1.03 + 0.04, Math.sin(turn) * s * 1.03));
      };
      pieces.forEach((piece, i) => piece(at(i), at(i + 1)));
    };
  },
  // ---- đeo hoặc đặt trên người
  hipdb({ dumbbell }) {
    const bell = dumbbell();
    return ({ pose }) => bell(pose.pt('P', v(0, 0.93, 0.135)), v(1, 0, 0).applyQuaternion(pose.bones.P.q));
  },
  plate({ rod }) {
    const plate = rod('iron', 0.17);
    return ({ pose }) => {
      const c = pose.pt('T', v(0, 1.26, -0.12));
      plate(c, c.clone().addScaledVector(v(0, 0, -1).applyQuaternion(pose.bones.T.q), 0.045));
    };
  },
  belt({ rod }) {
    const weight = rod('iron', 0.13), strap = rod('band', 0.006);
    return ({ pose }) => {
      const c = pose.pt('P', v(0, 0.9, 0.14)), end = c.clone().add(v(0, -0.42, 0.06));
      strap(c, end);
      weight(end.clone().add(v(0, 0, -0.02)), end.clone().add(v(0, 0, 0.02)));
    };
  },
  band({ rod }, from: string | V3, to: string | V3) {
    return join(rod('band', 0.008), from, to);
  },
  // ---- phần chuyển động của máy tập
  /** Dây cáp hoặc cần máy nối hai điểm. */
  link({ rod }, from: string | V3, to: string | V3, radius: number) {
    return join(rod('iron', radius), from, to);
  },
  /** Thanh cầm ngang qua hai tay. */
  grip({ rod }, half: number) {
    const bar = rod('iron', 0.014);
    return ({ pose }) => {
      const c = midGrip(pose), d = barDir(pose);
      bar(c.clone().addScaledVector(d, -half), c.clone().addScaledVector(d, half));
    };
  },
  /** Tay nắm rời ở mỗi tay (left: chỉ tay trái). */
  grips({ rod }, left?: number) {
    const hands = (left ? [''] as const : ['', 'r'] as const).map((hand) => ({ hand, bar: rod('iron', 0.015) }));
    return ({ pose }) => hands.forEach(({ hand, bar }) => {
      const c = pose.grip(hand), d = pose.axis(hand);
      bar(c.clone().addScaledVector(d, -0.07), c.clone().addScaledVector(d, 0.07));
    });
  },
  /** Đệm lưng áp sau thân. */
  backpad: worn('T', [[0, 1.17, -0.17, 0.3, 0.56, 0.07]]),
  /** Hai đệm đè lên vai. */
  yoke: worn('T', [[0.13, 1.475, -0.04, 0.09, 0.05, 0.22], [-0.13, 1.475, -0.04, 0.09, 0.05, 0.22], [0, 1.475, -0.17, 0.4, 0.05, 0.05]]),
  hippad: worn('P', [[0, 0.95, -0.13, 0.32, 0.18, 0.07]]),
  /** Con lăn tì vào cổ chân (side 1: trước, -1: sau) và cần nối lên trục gối. one: chỉ chân trái. */
  roller({ rod }, side: number, one?: number) {
    const roll = rod('pad', 0.045), arm = rod('iron', 0.016);
    return ({ pose }) => {
      const at = (k: 'O' | 'Or', s: string) => pose.bones[k].o.clone().add(v(0, 0.07, 0.085 * side).applyQuaternion(pose.bones[s].q));
      const a = at('O', 'S'), b = one ? a.clone().add(v(-0.14, 0, 0)) : at('Or', 'Sr');
      const out = a.clone().add(v(0.09, 0, 0));
      roll(out, b.clone().add(v(one ? 0 : -0.09, 0, 0)));
      arm(out, pose.bones.S.o.clone().setX(out.x));
    };
  },
  /** Đệm nằm ngang trên hai đùi, gần gối. */
  thighpad({ rod }) {
    const roll = rod('pad', 0.045);
    return ({ pose }) => {
      const up = v(0, 0.115, 0);
      roll(ANCHOR.Kl(pose).add(up).add(v(0.07, 0, 0)), ANCHOR.Kr(pose).add(up).add(v(-0.07, 0, 0)));
    };
  },
  /** Đệm bên gối: side 1 ở mặt ngoài, -1 ở mặt trong. */
  kneepads({ add }, side: number) {
    const pads = [add('box', 'pad', [0.05, 0.14, 0.2]), add('box', 'pad', [0.05, 0.14, 0.2])];
    return ({ pose }) => pads.forEach((pad, i) => {
      pad.position.copy((i ? ANCHOR.Kr : ANCHOR.Kl)(pose)).add(v((i ? -0.1 : 0.1) * side, 0, 0));
    });
  },
  /** Bệ đỡ hai gối, đi lên xuống theo người. */
  kneepad({ add }) {
    const pad = add('box', 'pad', [0.42, 0.07, 0.36]);
    return ({ pose }) => void pad.position.copy(pose.bones.S.o).lerp(pose.bones.Sr.o, 0.5).add(v(0, -0.1, -0.1));
  },
  /** Bàn đạp dưới hai bàn chân, luôn nghiêng r độ. */
  sled({ add }, r: number) {
    const board = add('box', 'pad', [0.56, 0.04, 0.42]);
    board.rotation.x = r * RAD;
    const under = v(0, -0.022, -0.02).applyQuaternion(board.quaternion);
    return ({ pose }) => {
      const ball = (k: string) => pose.pt(k, v(k === 'O' ? 0.1 : -0.1, 0, 0.1));
      board.position.copy(ball('O')).lerp(ball('Or'), 0.5).add(under);
    };
  },
  // ---- đặt dưới chân
  ball({ add }) {
    const ball = add('ball', 'ball', [0.27, 0.27, 0.27]);
    return ({ pose }) => void ball.position.set(0, 0.27, pose.bones.O.o.z + 0.03);
  },
  towel({ add }) {
    const towel = add('box', 'wood', [0.36, 0.012, 0.3]);
    return ({ pose }) => void towel.position.set(0, 0.006, pose.bones.O.o.z + 0.05);
  },
  /** Vạch sàn trôi ngược để thấy người đang đi tới. */
  san({ add }, gap: number) {
    const n = Math.ceil(1.1 / gap), marks = Array.from({ length: 2 * n + 1 }, () => add('box', 'wood', [0.7, 0.004, 0.018]));
    return ({ travel }) => marks.forEach((m, i) => {
      const z = (i - n) * gap - (travel % gap);
      m.position.set(0, 0.002, z);
      m.scale.x = 0.7 * Math.max(0.001, Math.min(1, (1.15 - Math.abs(z)) * 4));
    });
  },
  // ---- đứng yên trong phòng
  bar({ rod }, y: number, z: number) {
    rod('iron', 0.017)(v(-0.85, y, z), v(0.85, y, z));
  },
  bars({ rod }, y: number, x: number, len = 0.8) {
    for (const s of x ? [x, -x] : [0]) rod('iron', 0.019)(v(s, y, -len / 2), v(s, y, len / 2));
  },
  box({ add }, x: number, y: number, z: number, w: number, h: number, d: number, r = 0) {
    const thin = w < 0.1 || h < 0.06 || (d < 0.06 && w < 0.5);
    const o = add('box', thin ? 'iron' : h > 1 ? 'wood' : 'pad', [w, h, d]);
    o.position.set(x, y, z);
    o.rotation.x = r * RAD;
  },
  /** Ghế dài dựng nghiêng r độ, mặt ngồi cao y. */
  slant({ add, rod }, r: number, y: number) {
    const q = new Quaternion().setFromAxisAngle(v(1, 0, 0), r * RAD);
    const c = v(0, y, 0).addScaledVector(UP.clone().applyQuaternion(q), 0.32).addScaledVector(v(0, 0, -1).applyQuaternion(q), 0.15);
    const back = add('box', 'pad', [0.3, 0.86, 0.06]);
    back.position.copy(c);
    back.quaternion.copy(q);
    add('box', 'pad', [0.3, 0.06, 0.36]).position.set(0, y - 0.14, 0.06);
    rod('iron', 0.03)(c.clone(), v(0, 0, c.z));
    rod('iron', 0.03)(v(0, y - 0.14, 0.12), v(0, 0, 0.12));
  },
  /** Đệm tì nghiêng r độ. */
  pad({ add, rod }, r?: number) {
    const a = (r ?? 45) * RAD;
    const c = v(0, r ? 0.72 : 0.85, r ? -0.12 : 0)
      .addScaledVector(v(0, Math.cos(a), Math.sin(a)), r ? 0.36 : -0.14)
      .addScaledVector(v(0, -Math.sin(a), Math.cos(a)), r ? 0.18 : 0.17);
    const pad = add('box', 'pad', [0.34, 0.32, 0.07]);
    pad.position.copy(c);
    pad.rotation.x = a;
    rod('iron', 0.03)(c, v(0, 0, c.z));
  },
};

/** Phần dụng cụ thò xa hơn tay chân mà khung nhìn phải ôm cả: hai đầu tạ, bàn đạp, cần máy. */
export const gearReach = (specs: GearSpec[] = [], pose: Solved): Vector3[] =>
  specs.flatMap(([kind, z, to, radius]) => {
    if (kind === 'landmine') return [v(0, 0, z as number)];
    if (kind === 'sled') return [pose.bones.O.o.clone().add(v(0, 0.2, 0.15))];
    if (kind === 'link' && (radius as number) > 0.01) return [z, to].filter((p) => Array.isArray(p)).map((p) => v(...(p as V3)));
    if (kind !== 'barbell' && kind !== 'trapbar') return [];
    return [1, -1].flatMap((s) => [PLATE, -PLATE].map((y) => midGrip(pose).add(v(s * BAR_HALF, y, 0))));
  });

/** Dụng cụ của bài đang tập, đặt theo tay chân ở mỗi khung hình. */
export class Gear {
  readonly scene = new Scene();
  private group = new Group();
  private updates: Update[] = [];

  constructor() {
    const sun = new DirectionalLight(0xffffff, 1.8);
    sun.position.set(2, 4, 3);
    this.scene.add(new HemisphereLight(color(0xffffff), color(0x5a7a78), 2.2), sun, this.group);
  }

  get empty() { return !this.group.children.length; }

  set(specs: GearSpec[] = []) {
    this.group.clear();
    const b = builder(this.group);
    this.updates = specs.map(([kind, ...args]) => MAKERS[kind](b, ...args)).filter((u) => !!u);
  }

  update(frame: Frame) { this.updates.forEach((u) => u(frame)); }
}
