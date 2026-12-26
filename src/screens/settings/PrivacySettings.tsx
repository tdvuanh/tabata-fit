import { useState } from 'react';
import { MemberLinkForm } from '../../components/MemberLinkForm';
import { useAccount } from '../../lib/account';
import { memberCode, unlinkMember } from '../../lib/member';
import { ghost } from '../../ui';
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
        ) : <MemberLinkForm />}
      </div>
    </Section>
  );
}
