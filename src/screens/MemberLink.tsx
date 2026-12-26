import { useState } from 'react';
import { sync } from '../lib/account';
import { linkMember, parseCode } from '../lib/member';
import { Screen, ghost, isIOS, primary, standalone } from '../ui';

// thay luôn địa chỉ để mã không nằm lại trong nút quay lại
const leave = () => location.replace('#/');

/* ---------- #/hv/<mã>: hội viên mở link riêng, đồng ý rồi mới gửi ---------- */
export function MemberLink({ code: raw }: { code?: string }) {
  const code = parseCode(raw);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(code ? '' : 'Link này chưa đủ. Bạn mở lại link trong tin nhắn, hoặc xin chuyên gia gửi lại.');
  const accept = async () => {
    if (!code) return;
    setBusy(true);
    try {
      if (await linkMember(code)) {
        void sync(); // đăng nhập từ trước thì gắn luôn tài khoản với hội viên
        return leave();
      }
      setError('Link này không còn dùng được. Bạn xin chuyên gia gửi link mới nhé.');
    } catch {
      setError('Chưa nối được. Bạn kiểm tra mạng rồi bấm lại.');
    }
    setBusy(false);
  };
  return (
    <Screen>
      <h1 className="mt-6 text-[28px] leading-tight font-bold tracking-tight">Cho câu lạc bộ biết bạn dùng GymBub?</h1>
      <p className="text-base leading-relaxed text-ink-2">Link này do câu lạc bộ Sức Sống Mới gửi riêng cho bạn.</p>
      <Info title="Chuyên gia sẽ thấy">Ngày gần nhất bạn mở GymBub.</Info>
      <Info title="Chuyên gia không thấy">Hồ sơ, bài tập, số kg và lịch sử tập.</Info>
      <p className="text-sm leading-relaxed text-ink-2">Không đồng ý thì app vẫn đủ mọi tính năng. Đồng ý rồi vẫn ngừng được trong Cài đặt.</p>
      {isIOS && !standalone && (
        <p className="text-sm leading-relaxed text-ink-2">Bạn đã cài GymBub ra màn hình chính? Chép link này, mở app đó, vào Cài đặt, mục Thông tin gửi đi rồi dán vào.</p>
      )}
      {error && <p role="alert" className="text-sm font-semibold text-prep">{error}</p>}
      <div className="flex flex-col gap-2.5">
        {code && <button className={primary + ' disabled:opacity-50'} disabled={busy} onClick={accept}>{busy ? 'Đang nối…' : 'Đồng ý'}</button>}
        <button className={ghost + ' h-13'} disabled={busy} onClick={leave}>{code ? 'Không đồng ý' : 'Vào app'}</button>
      </div>
    </Screen>
  );
}

function Info({ title, children }: { title: string; children: string }) {
  return (
    <section className="flex flex-col gap-1 rounded-2xl bg-surface p-4 shadow-card">
      <h2 className="text-[15px] font-bold">{title}</h2>
      <p className="text-sm leading-relaxed text-ink-2">{children}</p>
    </section>
  );
}
