import { useRef, useState } from 'react';
import { backupStatus } from '../../lib/backup';
import { actions, useData } from '../../lib/store';
import { ghost } from '../../ui';
import { Section } from './Section';

const exportBackup = () => {
  const url = URL.createObjectURL(actions.exportBackup());
  Object.assign(document.createElement('a'), { href: url, download: `gymbub-sao-luu-${new Date().toISOString().slice(0, 10)}.json` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export function BackupSettings() {
  const status = backupStatus(useData().settings.lastBackupAt);
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState('');
  const importBackup = async (f?: File) => {
    if (!f) return;
    if (!confirm('Nhập bản sao lưu sẽ thay toàn bộ dữ liệu hiện tại. Tiếp tục?')) return;
    try {
      actions.importBackup(await f.text());
      setMsg('Đã nhập bản sao lưu.');
    } catch (e) {
      setMsg((e as Error).message);
    }
    if (file.current) file.current.value = '';
  };
  return (
    <Section id="data" title="Dữ liệu">
      <div className="flex flex-col gap-3 rounded-2xl bg-surface shadow-card p-4">
        <p className="text-[13px] leading-relaxed text-ink-2">Hồ sơ, lịch sử tập và giáo án của bạn chỉ lưu trên máy này. Xoá dữ liệu trình duyệt là mất, nên thỉnh thoảng sao lưu.</p>
        <p className="text-[13px] leading-relaxed text-ink-2">App có đếm ẩn danh số lượt mở và số buổi tập để biết có bao nhiêu người dùng. Tên, hồ sơ và kết quả tập của bạn không gửi đi.</p>
        <div className="flex gap-2">
          <button className={ghost + ' flex-1'} onClick={exportBackup}>Xuất bản sao lưu</button>
          <button className={ghost + ' flex-1'} onClick={() => file.current?.click()}>Nhập lại</button>
          <input ref={file} type="file" accept="application/json,.json" className="hidden" onChange={(e) => importBackup(e.target.files?.[0])} />
        </div>
        <p className={`text-xs ${status.old ? 'text-prep' : 'text-ink-3'}`} role="status">{msg || status.text}</p>
      </div>
    </Section>
  );
}
