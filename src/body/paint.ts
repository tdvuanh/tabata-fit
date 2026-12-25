import { muscles } from './moves.js';
import type { Exercise } from '../lib/exercises.ts';
import type { BodyModel, Part } from './model.ts';

/** Chọn một cơ (i) hoặc cả nhóm (g). */
export type Selection = { i: number; g?: undefined } | { g: string; i?: undefined } | null;
/** 0 khối cơ, 1 chi tiết, 2 cơ sâu, 4 xương */
export type Depth = 0 | 1 | 2 | 4;

export const ROLE = { main: 0xf0483f, helper: 0xffa63d };
const CREAM = 0xf6f3d9;
const PLAIN: Record<Exclude<Part['k'], 'mus'>, number> = { bone: 0xe6dcc6, cart: 0xb9cfd0, conn: 0xe2d6bf, eye: 0xffffff };
/** Màu pastel của từng mảng, khoá theo cơ đại diện trong `reg`. */
const PASTEL: Record<number, number | undefined> = {
  4: 0xfcc6a4, 7: 0xb9ecfb, 12: 0xb4eeb4, 13: 0xb4eeb4, 14: 0xb4eeb4, 16: 0xfcc6a4, 20: 0xf98d86, 21: 0xf98d86,
  22: 0xf98d86, 23: 0xe6b0e2, 30: 0xf4d0f7, 37: 0xf98d86, 38: 0xb4eeb4, 41: 0xa9dcfb, 42: 0x7f9fea, 44: 0xb9ecfb,
  46: 0xf98d86, 50: 0xa9dcfb, 53: 0xfcc6a4, 64: 0x9a94ee, 65: 0x9a94ee, 70: 0xf4d0f7, 73: 0xf98d86, 74: 0xa9dcfb,
  75: 0xa9dcfb, 76: 0xa9dcfb, 79: 0x7f9fea, 83: 0xb4eeb4, 84: 0xfcc6a4, 86: 0xe6b0e2, 87: 0xb9ecfb, 89: 0xb9ecfb,
  91: 0xfcc6a4, 95: 0xfcc6a4, 96: 0x7f9fea,
};
/** Cơ chính nằm dưới lớp khác thì cho lớp che nó trong đi. */
const VEIL: Record<string, string[] | undefined> = { 'Lower Back': ['Cơ lưng rộng', 'Cơ răng sau dưới', 'Cơ thang dưới', 'Gân và cân'] };
const HEAD = 3; // chỉ số của đầu trên vỏ

const rgb = (c: number) => [c >> 16, (c >> 8) & 255, c & 255];
const blend = (a: number, b: number, t: number) => rgb(a).reduce((s, x, k) => s * 256 + Math.round(x + (rgb(b)[k] - x) * t), 0);

/** Cơ nào được tô nổi: theo lựa chọn nếu có, không thì theo bài đang tập. */
function highlights({ parts }: BodyModel, sel: Selection, ex: Exercise | null): Map<number, number> {
  const hot = new Map<number, number>();
  if (sel) parts.forEach((p, i) => { if (sel.g ? p.g === sel.g : i === sel.i) hot.set(i, ROLE.main); });
  else if (ex) {
    const at = new Map(parts.map((p, i) => [p.n, i]));
    const { m, p } = muscles(ex);
    for (const n of p) hot.set(at.get(n)!, ROLE.helper);
    for (const n of m) hot.set(at.get(n)!, ROLE.main);
  }
  return hot;
}

export interface Paint {
  /** màu RGBA của từng cơ trên lưới chi tiết và trên vỏ */
  detail: Uint8Array; skin: Uint8Array;
  showDetail: boolean; showSkin: boolean;
  /** cần lưới chi tiết nhưng chưa tải */
  wantDetail: boolean;
  hasGhosts: boolean; hideHead: boolean;
}

/** Tính màu và ẩn hiện của mọi cơ. Hàm thuần, không đụng tới three.js. */
export function paint(model: BodyModel, { sel, ex, depth, hasDetail }: { sel: Selection; ex: Exercise | null; depth: Depth; hasDetail: boolean }): Paint {
  const { parts, reg } = model;
  const regionOf = (i: number) => reg.find((r) => r.includes(i));
  const hot = highlights(model, sel, ex);
  const veil = (!sel && ex && VEIL[ex.muscle]) || [];
  // cơ nằm sâu không có mặt trên vỏ thì chuyển sang lưới chi tiết để thấy được
  const face = !!sel && (sel.g ?? parts[sel.i!].g) === 'Mặt';
  const hidden = sel?.i !== undefined && parts[sel.i].y > 1 && regionOf(sel.i)?.[0] !== sel.i;
  const level = depth || (face || hidden ? 1 : 0);
  const showDetail = level > 0 && hasDetail;
  const headOnly = level < 4 && !face;
  const deepest = sel ? Math.max(...[...hot.keys()].map((i) => parts[i].y)) : 0;
  const rest = (c: number) => (hot.size ? blend(c, CREAM, 0.82) : c);

  const alphaOf = (p: Part, i: number) => {
    if (p.k === 'eye') return 0;
    if (p.k === 'conn') return level > 1 ? 0 : deepest > 1 || veil.includes(p.n) ? 128 : 255;
    if (p.k !== 'mus') return 255;
    if (p.g === 'Mặt' && !face) return 0;
    if (hot.has(i)) return 255;
    return p.y < level ? 0 : p.y < deepest || veil.includes(p.n) ? 128 : 255;
  };
  const detail = new Uint8Array(256 * 4), skin = new Uint8Array(256 * 4);
  let hasGhosts = false;
  parts.forEach((p, i) => {
    const color = p.k === 'mus' ? hot.get(i) ?? rest(PASTEL[regionOf(i)?.[0] ?? -1] ?? CREAM) : PLAIN[p.k];
    const alpha = alphaOf(p, i);
    if (alpha === 128 && showDetail) hasGhosts = true;
    detail.set([...rgb(color), alpha], i * 4);
    // mảng trên vỏ gộp nhiều cơ: cơ chính được ưu tiên hơn cơ phụ
    const roles = (reg.find((r) => r[0] === i) ?? []).map((k) => hot.get(k)).filter((c) => c !== undefined);
    const role = roles.includes(ROLE.main) ? ROLE.main : roles[0];
    const pastel = PASTEL[i];
    skin.set([...rgb(role ?? (pastel === undefined ? CREAM : rest(pastel))), !showDetail || (i === HEAD && headOnly) ? 255 : 0], i * 4);
  });
  return { detail, skin, showDetail, showSkin: !showDetail || headOnly, wantDetail: level > 0 && !hasDetail, hasGhosts, hideHead: headOnly };
}
