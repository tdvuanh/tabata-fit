// Khoá công khai của CRM Sức Sống Mới, nằm sẵn trong web khoá học và app Club. Quyền do CRM chặn.
const URL_PING = 'https://gkbhrhnnghcwycjeosth.supabase.co/rest/v1/rpc/gymbub_ping';
const PUBLIC_KEY = 'sb_publishable_n1NMpT_br9MhQppQo3-u-A_K7a1QcKW';

// để ngoài tabata:v1 nên không vào file sao lưu: nhập bản sao lưu của người khác không thành ra báo hộ họ
const CODE = 'gymbub:ma-hoi-vien';
const SENT = 'gymbub:ngay-bao';

/** Lấy mã từ cả đường link hoặc từ riêng mã. */
export const parseCode = (text = '') => text.match(/[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}/i)?.[0].toLowerCase();

const read = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // máy chặn lưu trữ
  }
};
export const memberCode = () => read(CODE);

/** Chỉ gửi mã; CRM tự ghi ngày hôm nay và trả về mã còn dùng được không. */
async function ping(code: string): Promise<boolean> {
  const r = await fetch(URL_PING, {
    method: 'POST',
    headers: { apikey: PUBLIC_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_code: code }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!r.ok) throw new Error(`CRM trả ${r.status}`);
  return (await r.json()) === true;
}

/** Gọi sau khi người dùng đã đồng ý. false là mã không còn dùng được; mất mạng thì ném lỗi. */
export async function linkMember(code: string, today = new Date().toDateString()): Promise<boolean> {
  if (!(await ping(code))) return false;
  localStorage.setItem(CODE, code);
  localStorage.setItem(SENT, today);
  return true;
}

export function unlinkMember() {
  localStorage.removeItem(CODE);
  localStorage.removeItem(SENT);
}

/** Mỗi ngày báo một lần; mất mạng thì lần mở sau báo lại. Mã đã bị CRM đổi thì gỡ luôn. */
export async function reportOpen(today = new Date().toDateString()) {
  const code = memberCode();
  if (!code || read(SENT) === today) return;
  try {
    const valid = await ping(code);
    if (memberCode() !== code) return; // vừa bấm Ngừng gửi hoặc đổi link trong lúc chờ
    if (valid) localStorage.setItem(SENT, today);
    else unlinkMember();
  } catch {
    /* lần mở sau thử lại */
  }
}

export function startMemberReport() {
  void reportOpen();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') void reportOpen(); });
}
