import { InstallGuide } from '../../components/InstallGuide';
import { standalone } from '../../ui';
import { Section } from './Section';

/** Đã cài rồi thì không hiện gì. */
export function InstallSettings() {
  if (standalone) return null;
  return (
    <Section id="install" title="Cài app ra màn hình chính">
      <div className="flex flex-col gap-3 rounded-2xl bg-surface shadow-card p-4">
        <p className="text-[13px] text-ink-2">Mở nhanh, chạy cả khi không có mạng.</p>
        <InstallGuide />
      </div>
    </Section>
  );
}
