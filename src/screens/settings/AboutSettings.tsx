import { BodyCredit } from '../../components/Credits';
import { replayTours } from '../../components/Tour';
import { ghost, go } from '../../ui';
import { Section } from './Section';

export function AboutSettings() {
  return (
    <Section id="about" title="Giới thiệu và hướng dẫn">
      <div className="flex gap-2">
        <a href="#/intro" className={ghost + ' h-13 flex-1'}>Giới thiệu app</a>
        <button className={ghost + ' h-13 flex-1'} onClick={() => { replayTours(); go('#/'); }}>Xem lại hướng dẫn</button>
      </div>
      <BodyCredit />
      <p className="text-center text-xs text-ink-3">GymBub, trợ lý tập luyện cá nhân<br />Phiên bản {__APP_VERSION__}</p>
    </Section>
  );
}
