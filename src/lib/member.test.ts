import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { linkMember, memberCode, parseCode, reportOpen, unlinkMember } from './member.ts';

const CODE = '3f2b8c1e-9a4d-4c6f-8b2a-1d5e7f9a0b3c';
const g = globalThis as any;
let sent: string[];
let answer: () => unknown;

beforeEach(() => {
  const mem = new Map<string, string>();
  sent = [];
  answer = () => true;
  g.localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => mem.set(k, v), removeItem: (k: string) => mem.delete(k) };
  g.fetch = async (_: string, o: { body: string }) => {
    sent.push(o.body);
    return new Response(JSON.stringify(answer()));
  };
});

test('nhận cả link lẫn mã, chữ lạ thì không', () => {
  assert.equal(parseCode(`Bạn mở https://gymbub.vercel.app/#/hv/${CODE.toUpperCase()} nhé`), CODE);
  assert.equal(parseCode(CODE), CODE);
  assert.equal(parseCode('#/hv/abc'), undefined);
});

test('chưa nối link thì không gửi gì', async () => {
  await reportOpen('T2');
  assert.deepEqual(sent, []);
});

test('mỗi ngày báo một lần, chỉ gửi mã, mất mạng thì báo lại', async () => {
  await linkMember(CODE, 'T2');
  await reportOpen('T2');
  assert.deepEqual(sent, [JSON.stringify({ p_code: CODE })]);
  answer = () => { throw new Error('mất mạng'); };
  await reportOpen('T3');
  answer = () => true;
  await reportOpen('T3');
  await reportOpen('T3');
  assert.equal(sent.length, 3);
});

test('mã sai thì không lưu, mã bị đổi thì gỡ', async () => {
  answer = () => false;
  assert.equal(await linkMember(CODE, 'T2'), false);
  assert.equal(memberCode(), null);
  answer = () => true;
  await linkMember(CODE, 'T2');
  answer = () => false;
  await reportOpen('T3');
  assert.equal(memberCode(), null);
});

test('bấm Ngừng gửi trong lúc đang báo thì không nối lại', async () => {
  await linkMember(CODE, 'T2');
  const waiting = reportOpen('T3');
  unlinkMember();
  await waiting;
  await reportOpen('T4');
  assert.equal(memberCode(), null);
  assert.equal(sent.length, 2);
});
