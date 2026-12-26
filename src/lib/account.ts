import { useSyncExternalStore } from 'react';
import type { AuthError, Provider } from '@supabase/supabase-js';
import { CRM_KEY, CRM_URL } from './crm';
import { memberCode } from './member';
import { actions, getData, onData } from './store';
import { hasData, mergeSync, pickSync, same, type SyncData } from './sync';

export const SESSION_KEY = 'gymbub:tai-khoan';
/** Bản của lần đồng bộ trước và chủ của nó, xem mergeSync. */
const BASE = 'gymbub:dong-bo';
const OPENED = 'gymbub:ngay-dang-nhap';
const WAIT = 3000;

export interface Account {
  user?: { id: string; email: string };
  /** Vừa từ Google về, đang đổi mã lấy phiên. */
  returning?: boolean;
  sync: 'idle' | 'busy' | 'done' | 'failed'; error?: string;
}
let account: Account = { sync: 'idle' };
const listeners = new Set<() => void>();
const set = (p: Partial<Account>) => { account = { ...account, ...p }; listeners.forEach((l) => l()); };
export const useAccount = () => useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => account);

const FAILED = 'Chưa đăng nhập được. Bạn thử lại nhé.';
/** Biết ngay lúc mở app, chưa cần tải thư viện đăng nhập. */
export const hasSession = () => {
  try {
    return !!localStorage.getItem(SESSION_KEY);
  } catch {
    return false; // máy chặn lưu trữ
  }
};

/** Người không đăng nhập thì không phải tải thư viện này. */
let started: Promise<typeof import('./supabase').supabase> | undefined;
const client = () => (started ??= import('./supabase').then(({ supabase }) => {
  supabase.auth.onAuthStateChange((_, session) => {
    const u = session?.user;
    if (account.returning) set({ returning: false, error: u ? undefined : FAILED });
    if (u?.id === account.user?.id) return;
    set({ user: u && { id: u.id, email: u.email ?? '' }, sync: 'idle', error: undefined });
    // supabase-js khoá phiên trong lúc gọi hàm này, gọi API ngay là treo
    if (u) setTimeout(sync);
  });
  return supabase;
}, (e) => { started = undefined; throw e; }));

/* ---------- đăng nhập ---------- */
export type Method = 'google' | 'apple' | 'email';
/** Chưa nối SMTP riêng thì Supabase không gửi mã cho người ngoài. Nối xong đổi thành true là ô email hiện lại. */
const EMAIL_READY: boolean = false;
/** Hỏi kho xem đang bật cách nào, nên bật Apple sau này không phải sửa app. */
export async function signInMethods(): Promise<Method[]> {
  const r = await fetch(`${CRM_URL}/auth/v1/settings`, { headers: { apikey: CRM_KEY } });
  if (!r.ok) throw new Error(`settings ${r.status}`);
  const { external } = await r.json() as { external: Record<string, boolean> };
  return (['google', 'apple', 'email'] as const).filter((m) => external[m] && (m !== 'email' || EMAIL_READY));
}

const ERRORS: Record<string, string> = {
  otp_expired: 'Mã sai hoặc đã hết hạn. Bạn kiểm tra lại, hoặc xin mã mới.',
  over_email_send_rate_limit: 'Vừa gửi mã rồi. Bạn đợi một phút rồi xin lại.',
  over_request_rate_limit: 'Thử nhiều lần quá. Bạn đợi vài phút rồi thử lại.',
  email_address_invalid: 'Email này chưa đúng. Bạn xem lại nhé.',
  signup_disabled: 'Hiện chưa nhận tài khoản mới.',
};
const check = (error: AuthError | null) => { if (error) throw new Error(ERRORS[error.code ?? ''] ?? 'Chưa đăng nhập được. Bạn kiểm tra mạng rồi thử lại.'); };

export async function signInWith(provider: Provider) {
  check((await (await client()).auth.signInWithOAuth({ provider, options: { redirectTo: `${location.origin}/` } })).error);
}
export async function sendCode(email: string) {
  check((await (await client()).auth.signInWithOtp({ email })).error);
}
export async function verifyCode(email: string, token: string) {
  check((await (await client()).auth.verifyOtp({ email, token, type: 'email' })).error);
}

/* ---------- đồng bộ ---------- */
const readBase = (): { user: string; data: SyncData } | undefined => {
  try {
    return JSON.parse(localStorage.getItem(BASE) ?? 'null') ?? undefined;
  } catch {
    return;
  }
};

async function run(user: string) {
  const db = await client();
  const base = readBase();
  if (base && base.user !== user) {
    if (!confirm('Máy này đang giữ buổi tập của một tài khoản khác. Thay bằng buổi tập của tài khoản vừa đăng nhập?')) {
      await db.auth.signOut({ scope: 'local' });
      return;
    }
    forget();
  }
  const opened = `${new Date().toDateString()} ${user} ${memberCode() ?? ''}`;
  if (localStorage.getItem(OPENED) !== opened) {
    const { error } = await db.rpc('gymbub_open', { p_code: memberCode() });
    if (error) throw error;
    localStorage.setItem(OPENED, opened);
  }
  // máy khác ghi xen vào giữa thì tải lại và ghép lần nữa
  for (let i = 0; i < 3; i++) {
    const { data: row, error } = await db.from('gymbub_data').select('data, version').eq('user_id', user).maybeSingle<{ data: SyncData; version: number }>();
    if (error) throw error;
    const mine = pickSync(getData());
    const merged = row ? mergeSync(readBase()?.data, mine, row.data) : mine;
    if (!same(merged, row?.data)) {
      const next = { data: merged, version: (row?.version ?? 0) + 1, updated_at: new Date().toISOString() };
      const saved = row
        ? await db.from('gymbub_data').update(next).eq('user_id', user).eq('version', row.version).select('version')
        : await db.from('gymbub_data').upsert({ user_id: user, ...next }, { ignoreDuplicates: true }).select('version');
      if (saved.error) throw saved.error;
      if (!saved.data.length) continue;
    }
    if (account.user?.id !== user) return;
    // vừa tập thêm set trong lúc chờ mạng thì ghép nốt, lần sau gửi
    actions.applySync(mergeSync(mine, pickSync(getData()), merged));
    localStorage.setItem(BASE, JSON.stringify({ user, data: merged }));
    return;
  }
  throw new Error('Máy khác đang ghi liên tục');
}

async function attempt(user: string): Promise<boolean> {
  set({ sync: 'busy' });
  try {
    if (!navigator.onLine) throw new Error('mất mạng'); // không thì supabase-js thử lại khá lâu
    await run(user);
    set({ sync: 'done' });
    return true;
  } catch {
    set({ sync: 'failed' });
    return false;
  }
}

let running: Promise<boolean> | undefined;
/** Trả về false khi chưa lưu được; dữ liệu vẫn nằm trên máy, lần sau gửi lại. */
export function sync(): Promise<boolean> {
  const user = account.user?.id;
  if (!user) return Promise.resolve(false);
  return (running ??= attempt(user).finally(() => { running = undefined; }));
}
const unsaved = () => !same(pickSync(getData()), readBase()?.data);

function forget() {
  actions.clearSynced();
  localStorage.removeItem(BASE);
}

/** Đăng xuất thì xoá buổi tập khỏi máy, để người đăng nhập sau không bị trộn. */
export async function signOut() {
  await running;
  if (unsaved()) await sync();
  if (unsaved() && !confirm('Chưa lưu được hết buổi tập vào tài khoản. Đăng xuất bây giờ là mất phần chưa lưu. Vẫn đăng xuất?')) return;
  const { error } = await (await client()).auth.signOut({ scope: 'local' });
  if (error) throw new Error('Chưa đăng xuất được. Bạn kiểm tra mạng rồi thử lại.');
  forget();
}

export async function deleteAccount() {
  await running;
  const db = await client();
  const { error } = await db.rpc('gymbub_delete_account');
  if (error) throw new Error('Chưa xoá được. Bạn kiểm tra mạng rồi thử lại.');
  localStorage.removeItem(BASE);
  await db.auth.signOut({ scope: 'local' });
}

export function startAccount() {
  const query = new URLSearchParams(location.search);
  const back = query.has('code') || query.has('error');
  if (query.has('error')) {
    history.replaceState(null, '', location.pathname);
    set({ error: FAILED });
  }
  // máy chưa có gì thì đang ở màn đăng nhập bắt buộc, xong là vào thẳng app
  if (back) location.hash = hasData(getData()) ? '#/account' : '#/';
  if (query.has('code')) set({ returning: true });
  if (query.has('code') || hasSession()) void client().catch(() => set({ sync: 'failed', ...(account.returning && { returning: false, error: FAILED }) }));

  let timer = 0;
  onData(() => {
    clearTimeout(timer);
    if (account.user) timer = window.setTimeout(() => { if (unsaved()) void sync(); }, WAIT);
  });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') void sync(); });
  addEventListener('online', () => void sync());
}
