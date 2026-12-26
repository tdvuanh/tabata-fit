import { listCard } from '../../components/LinkRow';
import { beep, canVibrate, say, unlockAudio } from '../../lib/audio';
import { actions, useData } from '../../lib/store';
import { Icon, Toggle, ghost } from '../../ui';
import { Section } from './Section';

const test = () => {
  unlockAudio();
  beep(true);
  setTimeout(() => say('Tập, Squat ôm tạ'), 450);
};

export function SoundSettings() {
  const { settings: s } = useData();
  const set = actions.setSettings;
  return (
    <Section id="sound" title="Âm thanh khi tập">
      <div className={listCard}>
        <Toggle label="Bíp đếm ngược 3, 2, 1" hint="Lúc sắp hết giờ nghỉ hoặc giờ giữ tư thế" checked={s.beep} onChange={(v) => set({ beep: v })} />
        <Toggle label="Giọng đọc" hint="Đọc tên bài và lúc nghỉ" checked={s.voice} onChange={(v) => set({ voice: v })} />
        <label className="flex items-center gap-3 border-b border-surface-2 px-4 py-2.5">
          <span className="flex-1 text-[15px] font-semibold">Giọng</span>
          <select className="h-11 rounded-xl border border-line bg-surface-2 px-2.5 text-base" value={s.voiceLang} onChange={(e) => set({ voiceLang: e.target.value as 'vi-VN' | 'en-US' })}>
            <option value="vi-VN">Tiếng Việt</option>
            <option value="en-US">English</option>
          </select>
        </label>
        <label className="flex flex-col gap-2 border-b border-surface-2 px-4 py-3.5">
          <span className="flex justify-between"><span className="text-[15px] font-semibold">Âm lượng</span><span className="text-[13px] text-ink-3">{Math.round(s.volume * 100)}%</span></span>
          <input type="range" min={0} max={100} value={Math.round(s.volume * 100)} onChange={(e) => set({ volume: Number(e.target.value) / 100 })} className="h-7 w-full accent-work" />
        </label>
        <Toggle label="Rung" hint={canVibrate() ? 'Khi xong set và hết giờ nghỉ' : 'Máy này không hỗ trợ rung'} checked={s.vibrate && canVibrate()} disabled={!canVibrate()} onChange={(v) => set({ vibrate: v })} />
        <div className="p-3"><button className={ghost + ' w-full text-work'} onClick={test}><Icon name="sound" size={18} />Nghe thử</button></div>
      </div>
    </Section>
  );
}
