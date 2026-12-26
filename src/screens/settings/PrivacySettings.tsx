import { useState, type FormEvent } from 'react';
import { useAccount } from '../../lib/account';
import { memberCode, parseCode, unlinkMember } from '../../lib/member';
import { field, ghost, go } from '../../ui';
import { Section } from './Section';

export function PrivacySettings() {
  const [linked, setLinked] = useState(() => !!memberCode());
  const { user } = useAccount();
  return (
    <Section id="privacy" title="Thông tin gửi đi">
      <div className="flex flex-col gap-3 rounded-2xl bg-surface shadow-card p-4">
        <p className="text-[13px] leading-relaxed text-ink-2">App có đếm ẩn danh số lượt mở và số buổi tập để biết có bao nhiêu người dùng.{!user && ' Tên, hồ sơ và kết quả tập của bạn không gửi đi.'}</p>
        {user && <p className="text-[13px] leading-relaxed text-ink-2">Bạn đang đăng nhập, nên hồ sơ và buổi tập được lưu vào tài khoản của bạn. <a href="#/account" className="font-semibold underline">Xem câu lạc bộ thấy gì</a></p>}
        {linked ? (
          <>
            <p className="text-[13px] leading-relaxed text-ink-2">Bạn đã nối với câu lạc bộ Sức Sống Mới, nên chuyên gia biết ngày gần nhất bạn mở GymBub. Ngừng gửi thì câu lạc bộ chỉ còn giữ ngày cuối cùng đã nhận.</p>
            <button className={ghost} onClick={() => { unlinkMember(); setLinked(false); }}>Ngừng gửi</button>
          </>
        ) : <LinkForm />}
      </div>
    </Section>
  );
}

/** App đã cài trên iPhone không mở được link từ Zalo và lưu tách với Safari, nên phải có chỗ dán. */
function LinkForm() {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const code = parseCode(text);
    if (code) go(`#/hv/${code}`); // sang màn xin phép, chưa gửi gì
    else setError('Chưa thấy mã trong link. Bạn chép lại cả link câu lạc bộ gửi nhé.');
  };
  return (
    <form className="flex flex-col gap-2" onSubmit={submit}>
      <label htmlFor="member-link" className="text-[13px] font-semibold">Hội viên Sức Sống Mới: dán link câu lạc bộ gửi</label>
      <div className="flex gap-2">
        <input id="member-link" className={field} value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" autoCapitalize="off" />
        <button className={ghost + ' h-12 shrink-0'}>Tiếp</button>
      </div>
      {error && <p role="alert" className="text-xs text-prep">{error}</p>}
    </form>
  );
}
