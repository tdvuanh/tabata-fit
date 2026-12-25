import { BufferAttribute, BufferGeometry, InterleavedBuffer, InterleavedBufferAttribute } from 'three';
import { fetchAsset, type MeshMeta } from './model';

/** Tải mesh.json hoặc skin.json: lưới nhị phân nén gzip, viết dạng base64. */
export async function fetchMesh(name: string, meta: MeshMeta, onProgress?: (frac: number) => void): Promise<Uint8Array> {
  const text = new Uint8Array(meta.file);
  const reader = (await fetchAsset(name)).body!.getReader();
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    text.set(value, got);
    got += value.length;
    onProgress?.(got / meta.file);
  }
  const zipped = Uint8Array.from(atob(JSON.parse(new TextDecoder().decode(text)).gzip_base64), (c) => c.charCodeAt(0));
  const raw = new Uint8Array(await new Response(new Blob([zipped]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  if (raw.length !== meta.size) throw new Error(`${name}: thiếu dữ liệu`);
  return raw;
}

type Channel = Uint8Array | Uint16Array | Int8Array;

/** Mỗi thành phần là một luồng byte riêng, lưu hiệu số với đỉnh liền trước (xem build.mjs của trang mẫu). */
function readStreams(raw: Uint8Array, { nv, nt }: MeshMeta, isSkin: boolean) {
  let at = 0;
  const index = new Uint32Array(nt * 3);
  for (let byte = 0; byte < 3; byte++) for (let c = 0; c < 3; c++) for (let i = 0; i < nt; i++) index[i * 3 + c] |= raw[at++] << (8 * byte);
  let hi = 0;
  for (let i = 0; i < index.length; i++) {
    const c = index[i];
    index[i] = hi - c;
    if (!c) hi++;
  }
  const read = (out: Channel, k: number, stride: number, bytes: number, mul = 1) => {
    const o = at;
    at += nv * bytes;
    let v = 0;
    for (let i = 0; i < nv; i++) {
      let z = raw[o + i];
      if (bytes > 1) z |= raw[o + nv + i] << 8;
      v += z & 1 ? -(z + 1) / 2 : z / 2;
      out[i * stride + k] = v * mul;
    }
  };
  const pos = new Uint16Array(nv * 3), dir = new Int8Array(nv * 4), bones = new Uint8Array(nv * 4), weights = new Uint8Array(nv * 4), id = new Uint8Array(nv * 2);
  for (let k = 0; k < 3; k++) read(pos, k, 3, 2);
  for (let k = 0; k < 3; k++) read(dir, k, 4, 1, isSkin ? 2 : 4);
  read(dir, 3, 4, 1, 8);
  for (let k = 0; k < 4; k++) read(bones, k, 4, 1);
  for (let k = 0; k < 3; k++) read(weights, k, 4, 1, 4);
  read(id, 0, 2, 1);
  read(id, 1, 2, 1, 8);
  for (let i = 0; i < nv; i++) weights[i * 4 + 3] = Math.max(0, 252 - weights[i * 4] - weights[i * 4 + 1] - weights[i * 4 + 2]);
  return { index, pos, dir, bones, weights, id };
}

/** File chỉ lưu nửa trái; nửa phải là soi gương: hoành độ đổi dấu, chỉ số đoạn xương +10, đảo chiều tam giác. */
export function buildGeometry(raw: Uint8Array, meta: MeshMeta, isSkin: boolean): BufferGeometry {
  const { nv, nt, midV, midT, lo, sc } = meta;
  const { index, pos, dir, bones, weights, id } = readStreams(raw, meta, isSkin);
  const extra = nv - midV, total = nv + extra;
  const mirror = <A extends Uint8Array | Int8Array>(a: A, stride: number, fix?: (out: A, i: number) => void): A => {
    const out = new (a.constructor as new (n: number) => A)(total * stride);
    out.set(a);
    out.set(a.subarray(midV * stride), nv * stride);
    if (fix) for (let i = nv * stride; i < total * stride; i += stride) fix(out, i);
    return out;
  };

  const position = new Float32Array(total * 3);
  for (let i = 0; i < total; i++) {
    const s = i < nv ? i : i - extra;
    position[i * 3] = (lo[0] + pos[s * 3] * sc) * (i < nv ? 1 : -1);
    position[i * 3 + 1] = lo[1] + pos[s * 3 + 1] * sc;
    position[i * 3 + 2] = lo[2] + pos[s * 3 + 2] * sc;
  }
  const faces = new Uint32Array((nt + nt - midT) * 3);
  faces.set(index);
  for (let i = midT, o = nt * 3; i < nt; i++, o += 3) {
    faces[o] = index[i * 3] + extra;
    faces[o + 1] = index[i * 3 + 2] + extra;
    faces[o + 2] = index[i * 3 + 1] + extra;
  }

  const geo = new BufferGeometry();
  geo.setIndex(new BufferAttribute(faces, 1));
  geo.setAttribute('position', new BufferAttribute(position, 3));
  const dirs = mirror(dir, 4, (b, i) => { b[i] = -b[i]; });
  geo.setAttribute('dir', new BufferAttribute(dirs, 4, true));
  // vỏ ghi sẵn pháp tuyến trong kênh dir, lưới chi tiết thì dir là hướng thớ cơ nên phải tính
  if (isSkin) geo.setAttribute('normal', new InterleavedBufferAttribute(new InterleavedBuffer(dirs, 4), 3, 0, true));
  else geo.computeVertexNormals();
  geo.setAttribute('ji', new BufferAttribute(mirror(bones, 4, (b, i) => { for (let k = i; k < i + 4; k++) if (b[k] > 4) b[k] += 10; }), 4));
  geo.setAttribute('jw', new BufferAttribute(mirror(weights, 4), 4, true));
  geo.setAttribute('id', new BufferAttribute(mirror(id, 2), 2));
  return geo;
}
