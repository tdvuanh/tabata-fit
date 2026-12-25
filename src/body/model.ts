import type { Pose } from './rig';

export interface MeshMeta { file: number; size: number; nv: number; nt: number; midV: number; midT: number; lo: number[]; sc: number }
export interface Part {
  /** tên tiếng Việt, tên Latin, nhóm, việc của cơ */
  n: string; l: string; g: string; a?: string;
  /** 1 nông, 2 giữa, 3 sâu, 4 xương */
  y: number;
  k: 'mus' | 'bone' | 'cart' | 'conn' | 'eye';
}
/** body.json: khung xương, danh sách cơ và thông số của hai lưới. */
export interface BodyModel extends MeshMeta {
  eye: [number, number, number];
  seg: string;
  parts: Part[];
  skin: MeshMeta;
  /** cơ nào gộp vào mảng nào trên vỏ, phần tử đầu là cơ đại diện */
  reg: number[][];
  /** tư thế gốc của vỏ */
  bind: Pose;
}

export async function fetchAsset(name: string): Promise<Response> {
  const r = await fetch(`body/${name}`);
  if (!r.ok) throw new Error(`${name} ${r.status}`);
  return r;
}
