import { actions, useData } from '../lib/store';
import { activeLog, advice, buildWorkout, minutes, nameVi, setsDone, type Advice } from '../lib/plan';
import { Icon, Play, Screen, ghost, primary } from '../ui';
import { Tour } from '../components/Tour';
import { WeekStrip } from '../components/WeekStrip';

const TOUR = [
  { target: 'today', text: 'Trả lời hai câu là app lên buổi tập kháng lực cho bạn. Tập xong, buổi sau tự chỉnh độ khó theo kết quả.' },
  { target: 'week', text: 'Tập xong buổi nào, ngày đó trong tuần sẽ được tô màu. Nhìn vào là biết tuần này tập đều chưa.' },
  { target: 'nav-body', text: 'Tab Cơ thể có mô hình 3D. Chạm vào một cơ để xem cơ đó làm việc gì và tập bằng bài nào.' },
  { target: 'nav-sets', text: 'Hẹn giờ Tabata nằm ở đây, có set mẫu và set bạn tự tạo.' },
  { target: 'settings', text: 'Vào Cài đặt để chỉnh âm thanh, sao lưu và cài app ra màn hình chính. Cài rồi thì không có mạng vẫn tập được.' },
];
const SAY: Record<Advice, string> = {
  train: 'Buổi tập hôm nay',
  done: 'Hôm nay tập xong rồi, nghỉ thôi',
  rest: 'Hôm qua vừa tập, hôm nay nên nghỉ',
  enough: 'Tuần này đủ buổi rồi',
};

export function Home() {
  const data = useData();
  const { profile, strength } = data;
  const active = activeLog(strength);
  const plan = profile && (active ?? buildWorkout(profile, strength));
  const a = profile && advice(profile, strength);
  const go = active || a?.state === 'train';

  return (
    <Screen nav="home">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[13px] text-ink-3">{new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit' })}</p>
          <h1 className="text-[22px] font-bold">Hôm nay tập gì?</h1>
        </div>
        <a href="#/settings" data-tour="settings" aria-label="Cài đặt" className="flex size-11 items-center justify-center rounded-full border border-line bg-surface"><Icon name="gear" /></a>
      </div>

      {plan && a ? (
        <section data-tour="today" className="flex flex-col gap-3.5 rounded-3xl border border-line bg-surface p-5">
          <div>
            <p className="text-[13px] font-semibold text-work">{active ? 'Buổi đang tập dở' : SAY[a.state]}</p>
            <h2 className="font-num text-[36px] leading-tight font-bold">{go ? 'Buổi' : 'Buổi tới:'} {plan.day}, toàn thân</h2>
            <p className="text-[13px] text-ink-3">{plan.items.length} bài · chừng {minutes(plan.items)} phút</p>
          </div>
          <p className="text-sm leading-relaxed text-ink-2">{plan.items.map((i) => nameVi(i.slug)).join(', ')}</p>
          <a href="#/workout" className={go ? primary : ghost}>{go && <Play />}{active ? `Tập tiếp, đã xong ${setsDone(active)} set` : go ? 'Vào tập' : 'Vẫn muốn tập'}</a>
        </section>
      ) : (
        <section data-tour="today" className="flex flex-col gap-3.5 rounded-3xl border border-line bg-surface p-5">
          <h2 className="font-num text-[36px] leading-tight font-bold">Tập kháng lực tại nhà</h2>
          <p className="text-sm leading-relaxed text-ink-2">Dành cho người mới. Trả lời hai câu, app lên buổi tập cho bạn, có mô hình 3D làm mẫu từng bài.{data.logs.length > 0 && ' Hẹn giờ Tabata và các set của bạn giờ nằm ở tab Tabata.'}</p>
          <a href="#/plan" className={primary}>Bắt đầu</a>
        </section>
      )}

      <section data-tour="week" className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <h2 className="font-bold">Tuần này</h2>
          {a && <span className="text-[13px] text-ink-3">{a.week}/{profile!.days} buổi kháng lực</span>}
        </div>
        <WeekStrip data={{ ...data, schedules: [] }} />
      </section>

      {profile && (
        <div className="grid grid-cols-2 gap-2.5">
          <a href="#/progress" className={ghost + ' h-13'}>Xem tiến độ</a>
          <a href="#/plan" className={ghost + ' h-13'}>Đổi lịch tập</a>
        </div>
      )}
      {!data.settings.tourDone && <Tour steps={TOUR} onDone={() => actions.setSettings({ tourDone: true })} />}
    </Screen>
  );
}
