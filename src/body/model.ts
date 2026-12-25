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

/** Tải mesh.json hoặc skin.json: lưới nhị phân nén gzip, viết dạng base64. Thông số tới sau cũng được, để khỏi chờ nhau. */
export async function fetchMesh(name: string, meta: MeshMeta | Promise<MeshMeta>, onProgress?: (frac: number) => void): Promise<Uint8Array> {
  const [res, { file, size }] = await Promise.all([fetchAsset(name), meta]);
  const text = new Uint8Array(file);
  const reader = res.body!.getReader();
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    text.set(value, got);
    got += value.length;
    onProgress?.(got / file);
  }
  const zipped = Uint8Array.from(atob(JSON.parse(new TextDecoder().decode(text)).gzip_base64), (c) => c.charCodeAt(0));
  const raw = new Uint8Array(await new Response(new Blob([zipped]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  if (raw.length !== size) throw new Error(`${name}: thiếu dữ liệu`);
  return raw;
}

/** Khung xương và vỏ, đủ để dựng mô hình. Lưới chi tiết nặng nên để lúc cần mới tải. */
export async function fetchBody(onProgress?: (frac: number) => void): Promise<[BodyModel, Uint8Array]> {
  const model: Promise<BodyModel> = fetchAsset('body.json').then((r) => r.json());
  return Promise.all([model, fetchMesh('skin.json', model.then((m) => m.skin), onProgress)]);
}
