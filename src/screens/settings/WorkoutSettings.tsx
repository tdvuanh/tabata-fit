import { listCard } from '../../components/LinkRow';
import { actions, useData } from '../../lib/store';
import { Stepper, Toggle } from '../../ui';
import { Section } from './Section';

export function WorkoutSettings() {
  const { settings: s } = useData();
  return (
    <Section id="workout" title="Trong lúc tập">
      <Stepper label="Nghỉ giữa các set kháng lực" unit="s" value={s.restSec} step={15} min={30} max={300} onChange={(v) => actions.setSettings({ restSec: v })} dot="var(--color-rest)" />
      <div className={listCard}>
        <Toggle label="Giữ màn hình luôn sáng" hint={'wakeLock' in navigator ? 'Không tự tắt màn hình khi đang tập' : 'Trình duyệt này không hỗ trợ'}
          checked={s.wakeLock} disabled={!('wakeLock' in navigator)} onChange={(v) => actions.setSettings({ wakeLock: v })} />
      </div>
    </Section>
  );
}
