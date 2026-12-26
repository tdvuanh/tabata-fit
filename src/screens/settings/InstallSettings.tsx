import { useEffect, useState } from 'react';
import { primary, standalone } from '../../ui';
import { Section } from './Section';

type InstallEvent = Event & { prompt: () => Promise<void> };
let installEvent: InstallEvent | null = null;
addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  installEvent = e as InstallEvent;
});

const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
const steps = isIOS
  ? ['Mở trang này bằng Safari, bấm nút Chia sẻ', 'Chọn "Thêm vào MH chính"']
  : ['Mở menu trình duyệt (icon ⋮ ở góc trên)', 'Chọn "Cài đặt ứng dụng" hoặc "Thêm vào màn hình chính"'];

/** Đã cài rồi thì không hiện gì. */
export function InstallSettings() {
  const [canInstall, setCanInstall] = useState(!!installEvent);
  useEffect(() => {
    const on = () => setCanInstall(true);
    addEventListener('beforeinstallprompt', on);
    return () => removeEventListener('beforeinstallprompt', on);
  }, []);
  if (standalone) return null;
  return (
    <Section id="install" title="Cài app ra màn hình chính">
      <div className="flex flex-col gap-3 rounded-2xl bg-surface shadow-card p-4">
        <p className="text-[13px] text-ink-2">Mở nhanh, chạy cả khi không có mạng.</p>
        {!isIOS && canInstall
          ? <button className={primary} onClick={() => installEvent?.prompt()}>Cài app</button>
          : <ol className="flex list-decimal flex-col gap-1.5 pl-5 text-[13px] text-ink-2">{steps.map((s) => <li key={s}>{s}</li>)}</ol>}
      </div>
    </Section>
  );
}
