import { useData } from '../lib/store';
import { activeLog, advice, minutes, nameVi, setsDone, type Advice, type Profile, type StrengthLog } from '../lib/plan';
import { activeProgram, buildWorkout, findProgram, perWeek, progress, type Program } from '../lib/program';
import { DOW, Icon, Play, Screen, ghost, primary } from '../ui';
import { Tour } from '../components/Tour';
import { WeekStrip } from '../components/WeekStrip';

const START_TOUR = [
  { target: 'today', text: 'Bấm Bắt đầu, trả lời hai câu: nhà bạn có đồ tập gì, mỗi tuần tập mấy buổi. App lên sẵn giáo án cho bạn.' },
];
const HOME_TOUR = [
  { target: 'today', text: 'Mở app ra, nhìn thẻ này là biết hôm nay tập gì hay nên nghỉ. Bấm Vào tập, app dẫn bạn từ khởi động tới bài cuối.' },
  { target: 'week', text: 'Tập xong ngày nào, ngày đó được tô màu. Bấm nút bên dưới để đặt giờ, điện thoại sẽ nhắc bạn tập.' },
  { target: 'nav-program', text: 'Giáo án: xem trước từng buổi, đổi giáo án khác hoặc tự soạn.' },
  { target: 'nav-explore', text: 'Khám phá: tìm bài tập, xem mô hình cơ thể 3D và tập Tabata.' },
  { target: 'settings', text: 'Cài đặt: chỉnh âm thanh, cài app ra màn hình chính, sao lưu. Muốn xem lại hướng dẫn này cũng vào đây.' },
];
const SAY: Record<Advice, string> = {
  train: 'Buổi tập hôm nay',
  done: 'Hôm nay tập xong rồi, nghỉ thôi',
  rest: 'Hôm qua vừa tập, hôm nay nên nghỉ',
  enough: 'Tuần này đủ buổi rồi',
};

export function Home() {
  const data = useData();
  const { profile, strength, programs } = data;
  const remind = profile?.remind;
  const active = activeLog(strength);
  // đang tập dở buổi của giáo án nào thì hiện giáo án đó
  const program = findProgram(active?.program, programs) ?? activeProgram(profile, programs);

  return (
    <Screen nav="home">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[13px] text-ink-3">{new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit' })}</p>
          <h1 className="text-[22px] font-bold">Hôm nay tập gì?</h1>
        </div>
        <a href="#/settings" data-tour="settings" aria-label="Cài đặt" className="flex size-11 items-center justify-center rounded-full border border-line bg-surface"><Icon name="gear" /></a>
      </div>

      {profile ? <TodayCard program={program} profile={profile} logs={strength} active={active} /> : (
        <section data-tour="today" className="flex flex-col gap-3.5 rounded-3xl border border-line bg-surface p-5">
          <h2 className="font-num text-[36px] leading-tight font-bold">Tập kháng lực tại nhà</h2>
          <p className="text-sm leading-relaxed text-ink-2">Dành cho người mới. Trả lời hai câu, app lên giáo án 8 tuần cho bạn, có mô hình 3D làm mẫu từng bài.{data.logs.length > 0 && ' Hẹn giờ Tabata và các set của bạn giờ nằm trong Khám phá.'}</p>
          <a href="#/plan" className={primary}>Bắt đầu</a>
        </section>
      )}

      <section data-tour="week" className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <h2 className="font-bold">Tuần này</h2>
          {profile && <span className="text-[13px] text-ink-3">{advice({ days: perWeek(program, profile) }, strength).week}/{perWeek(program, profile)} buổi kháng lực</span>}
        </div>
        <WeekStrip data={{ ...data, schedules: remind ? [{ id: '', setId: '', startDate: '', time: remind.time, repeatDays: remind.days, remindBeforeMin: 0 }] : [] }} />
        {profile && <a href="#/remind" className={ghost}><Icon name="cal" size={18} />{remind ? `Tập lúc ${remind.time}, ${remind.days.map((n) => DOW[n - 1]).join(' ')}` : 'Đặt giờ nhắc tập'}</a>}
      </section>

      {profile && (
        <div className="grid grid-cols-2 gap-2.5">
          <a href="#/progress" className={ghost + ' h-13'}>Xem tiến độ</a>
          <a href={`#/program/${program.id}`} className={ghost + ' h-13'}>Xem giáo án</a>
        </div>
      )}
      {profile ? <Tour key="home" name="tourHome" steps={HOME_TOUR} /> : <Tour key="start" name="tourStart" steps={START_TOUR} />}
    </Screen>
  );
}

/** Buổi hôm nay của giáo án đang theo, hoặc buổi đang tập dở. */
function TodayCard({ program, profile, logs, active }: { program: Program; profile: Profile; logs: StrengthLog[]; active?: StrengthLog }) {
  const { day, items } = active ?? buildWorkout(profile, logs, program);
  const title = program.days[day.charCodeAt(0) - 65]?.title;
  const { week, over } = progress(program, profile, logs);
  const { state } = advice({ days: perWeek(program, profile) }, logs);
  const train = state === 'train';
  return (
    <section data-tour="today" className="flex flex-col gap-3.5 rounded-3xl border border-line bg-surface p-5">
      <div>
        <p className="text-[13px] font-semibold text-work">{active ? 'Buổi đang tập dở' : SAY[state]}</p>
        <h2 className="font-num text-[36px] leading-tight font-bold">{active || train ? 'Buổi' : 'Buổi tới:'} {day}{title && `, ${title.toLowerCase()}`}</h2>
        <p className="text-[13px] text-ink-3">{program.name}, {over ? 'đã xong giáo án' : `tuần ${week}/${program.weeks}`}</p>
        <p className="text-[13px] text-ink-3">{items.length} bài · chừng {minutes(items)} phút</p>
      </div>
      <p className="text-sm leading-relaxed text-ink-2">{items.map((i) => nameVi(i.slug)).join(', ')}</p>
      {active || train
        ? <a href="#/workout" className={primary}><Play />{active ? `Tập tiếp, đã xong ${setsDone(active)} set` : 'Vào tập'}</a>
        : <a href="#/workout" className={ghost}>Vẫn muốn tập</a>}
    </section>
  );
}
