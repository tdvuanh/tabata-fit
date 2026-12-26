import { MemberLinkForm } from '../components/MemberLinkForm';
import { useAccount } from '../lib/account';
import { memberCode } from '../lib/member';
import { Screen, isIOS, standalone } from '../ui';
import { SignIn } from './Account';

/* ---------- màn bắt đăng nhập, hiện khi máy chưa có tài khoản lẫn buổi tập ---------- */
export function Login() {
  const { returning, error } = useAccount();
  return (
    <Screen>
      <h1 className="mt-6 text-[28px] leading-tight font-bold tracking-tight">Đăng nhập để bắt đầu</h1>
      {returning ? <p role="status" className="text-base text-ink-2">Đang đăng nhập…</p> : <SignIn key={error} initialError={error} />}
      {isIOS && standalone && !memberCode() && (
        <section className="rounded-2xl bg-surface p-4 shadow-card"><MemberLinkForm /></section>
      )}
      <a href="#/intro" className="flex h-11 shrink-0 items-center justify-center text-sm font-semibold text-ink-2">Xem GymBub làm được gì</a>
    </Screen>
  );
}
