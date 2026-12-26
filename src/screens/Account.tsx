import { useEffect, useState, type FormEvent } from 'react';
import { deleteAccount, sendCode, signInMethods, signInWith, signOut, sync, useAccount, verifyCode, type Account, type Method } from '../lib/account';
import { Screen, TopBar, field, ghost, primary } from '../ui';

/* ---------- #/account: đăng nhập, hoặc xem tài khoản đang dùng ---------- */
export function AccountPage() {
  const account = useAccount();
  return (
    <Screen>
      <TopBar title="Tài khoản" back="#/me" />
      {account.user ? <SignedIn email={account.user.email} sync={account.sync} /> : <SignIn initialError={account.error} />}
    </Screen>
  );
}

/** Chạy một việc cần mạng: khoá nút trong lúc chờ, lỗi thì hiện ra. */
function useTask(initialError = '') {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initialError);
  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    setError('');
    try {
      await task();
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  };
  return { busy, error, run };
}
const ErrorText = ({ text }: { text: string }) => (text ? <p role="alert" className="text-sm font-semibold text-prep">{text}</p> : null);

const SYNC_TEXT: Record<Account['sync'], string> = {
  idle: 'Đang chuẩn bị lưu…', busy: 'Đang lưu…', done: 'Đã lưu vào tài khoản.', failed: 'Chưa lưu được. Buổi tập vẫn còn trên máy, có mạng app sẽ lưu lại.',
};

function SignedIn({ email, sync: status }: { email: string; sync: Account['sync'] }) {
  const { busy, error, run } = useTask();
  const remove = () => {
    if (confirm('Xoá tài khoản GymBub và buổi tập đã lưu trong đó? Không lấy lại được. Buổi tập trên máy này vẫn còn.')) void run(deleteAccount);
  };
  return (
    <>
      <section className="flex flex-col gap-2 rounded-2xl bg-surface p-4 shadow-card">
        <h2 className="text-[17px] font-bold break-all">{email}</h2>
        <p role="status" className={`text-sm ${status === 'failed' ? 'text-prep' : 'text-ink-2'}`}>{SYNC_TEXT[status]}</p>
        {status === 'failed' && <button className={ghost} onClick={() => void sync()}>Lưu lại</button>}
      </section>
      <DataNote />
      <ErrorText text={error} />
      <div className="flex flex-col gap-2.5">
        <button className={ghost} disabled={busy} onClick={() => void run(signOut)}>Đăng xuất</button>
        <p className="text-center text-xs text-ink-3">Đăng xuất thì buổi tập được xoá khỏi máy này, đăng nhập lại là có.</p>
        <button className="h-11 text-sm font-semibold text-prep" disabled={busy} onClick={remove}>Xoá tài khoản</button>
      </div>
    </>
  );
}

function DataNote() {
  return (
    <section className="flex flex-col gap-2 rounded-2xl bg-surface p-4 text-sm leading-relaxed text-ink-2 shadow-card">
      <p>Tài khoản lưu hồ sơ tập, các buổi đã tập, giáo án và set bạn tự tạo, gồm cả những buổi đang có trên máy này.</p>
      <p>Câu lạc bộ Sức Sống Mới, nơi làm ra GymBub, thấy tên, email và ngày gần nhất bạn mở app. Bài tập và số kg không hiện trên trang quản lý của câu lạc bộ.</p>
    </section>
  );
}

const PROVIDERS = [['google', 'Đăng nhập bằng Google'], ['apple', 'Đăng nhập bằng Apple']] as const;
const inApp = /Zalo|FBAN|FBAV|Instagram/i.test(navigator.userAgent);

function SignIn({ initialError }: { initialError?: string }) {
  const [methods, setMethods] = useState<Method[]>();
  const { busy, error, run } = useTask(initialError);
  const load = () => run(async () => {
    try {
      setMethods(await signInMethods());
    } catch {
      throw new Error('Chưa nối được. Bạn kiểm tra mạng rồi thử lại.');
    }
  });
  useEffect(() => { if (!initialError) void load(); else void signInMethods().then(setMethods, () => {}); }, []);
  return (
    <>
      <p className="text-base leading-relaxed text-ink-2">Đăng nhập để đổi máy không mất buổi tập. Không đăng nhập thì app vẫn dùng được đầy đủ.</p>
      <DataNote />
      {methods ? (
        <div className="flex flex-col gap-2.5">
          {PROVIDERS.filter(([id]) => methods.includes(id)).map(([id, label]) => (
            <button key={id} className={ghost + ' h-13 text-base'} disabled={busy} onClick={() => void run(() => signInWith(id))}>{label}</button>
          ))}
          {inApp && methods.includes('google') && <p className="text-xs text-ink-3">Google không cho đăng nhập ngay trong Zalo hoặc Facebook. Bạn mở trang này bằng Safari hoặc Chrome, hoặc dùng email.</p>}
          {methods.includes('email') && <EmailForm />}
        </div>
      ) : error ? <button className={ghost} disabled={busy} onClick={() => void load()}>Thử lại</button> : <p className="text-sm text-ink-3">Đang tải…</p>}
      <ErrorText text={error} />
    </>
  );
}

function EmailForm() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const { busy, error, run } = useTask();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    void run(async () => {
      if (sent) return verifyCode(email.trim(), code.trim());
      await sendCode(email.trim());
      setSent(true);
    });
  };
  return (
    <form className="flex flex-col gap-2.5 rounded-2xl bg-surface p-4 shadow-card" onSubmit={submit}>
      {sent ? (
        <>
          <label htmlFor="code" className="text-sm font-semibold">Nhập mã vừa gửi tới {email}</label>
          <input id="code" className={field} value={code} onChange={(e) => setCode(e.target.value)} inputMode="numeric" autoComplete="one-time-code" required autoFocus />
          <p className="text-xs text-ink-3">Chưa thấy thì xem trong mục thư rác.</p>
        </>
      ) : (
        <>
          <label htmlFor="email" className="text-sm font-semibold">Đăng nhập bằng email, không cần mật khẩu</label>
          <input id="email" type="email" className={field} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
        </>
      )}
      <ErrorText text={error} />
      <button className={primary + ' disabled:opacity-50'} disabled={busy}>{busy ? 'Đang gửi…' : sent ? 'Đăng nhập' : 'Gửi mã cho tôi'}</button>
      {sent && <button type="button" className="h-11 text-sm font-semibold text-ink-2" onClick={() => { setSent(false); setCode(''); }}>Đổi email hoặc xin mã khác</button>}
    </form>
  );
}
