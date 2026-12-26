import { useEffect, useState } from 'react';
import { DayPicker } from '../components/DayPicker';
import { ymd } from '../components/WeekStrip';
import { deliverIcs, googleUrl, toIcs } from '../lib/ics';
import type { Reminder } from '../lib/plan';
import { activeProgram, perWeek } from '../lib/program';
import { actions, uid, useData, type Schedule } from '../lib/store';
import { Icon, Screen, TopBar, field, ghost, go, primary } from '../ui';

/** Thứ gợi ý theo số buổi mỗi tuần, cách nhau để cơ kịp hồi. */
const SUGGEST = [[1], [1, 4], [1, 3, 5], [1, 2, 4, 5]];
const EVENT = { title: 'Tập kháng lực', detail: 'Mở app và bấm Vào tập.', seconds: 45 * 60 };

/* ---------- #/remind: chọn thứ và giờ, đưa vào lịch điện thoại để máy nhắc ---------- */
export function Remind() {
  const { profile, programs, settings } = useData();
  const [form, setForm] = useState<Reminder>(() => profile?.remind
    ?? { days: SUGGEST[(profile ? perWeek(activeProgram(profile, programs), profile) : 3) - 1] ?? [1, 2, 3, 4, 5, 6], time: '18:00' });
  const [saved, setSaved] = useState(false);
  useEffect(() => { if (!profile) go('#/plan'); }, [profile]);
  if (!profile) return null;

  const schedule: Schedule = { id: uid(), setId: '', startDate: ymd(new Date()), time: form.time, repeatDays: form.days, remindBeforeMin: settings.remindBeforeMin };
  const save = () => { actions.setProfile({ ...profile, remind: form }); setSaved(true); };
  const off = () => { actions.setProfile({ ...profile, remind: undefined }); go('#/'); };
  const none = form.days.length === 0;

  return (
    <Screen>
      <TopBar title="Nhắc giờ tập" back="#/" prev />
      <section className="flex flex-col gap-2.5">
        <h2 className="text-[17px] font-bold">Bạn tập vào thứ mấy?</h2>
        <DayPicker value={form.days} onChange={(days) => setForm({ ...form, days })} />
      </section>
      <label className="flex flex-col gap-2.5 text-[17px] font-bold">Mấy giờ?
        <input type="time" className={field + ' font-normal'} value={form.time} required onChange={(e) => e.target.value && setForm({ ...form, time: e.target.value })} />
      </label>
      <section className="flex flex-col gap-2.5">
        <button className={primary + ' disabled:opacity-40'} disabled={none} onClick={() => { save(); void deliverIcs(toIcs(schedule, EVENT), 'lich-tap'); }}><Icon name="cal" size={18} />Thêm vào lịch trên máy</button>
        {none
          ? <p className="text-center text-sm text-ink-3">Chọn ít nhất một ngày.</p>
          : <a href={googleUrl(schedule, EVENT)} target="_blank" rel="noreferrer" className={ghost + ' h-13'} onClick={save}>Thêm vào Google Calendar</a>}
      </section>
      <p className="text-sm leading-relaxed text-ink-2" role="status">
        {saved ? 'Đã lưu trong app. Bấm Thêm hoặc Lưu ở màn lịch thì tới giờ máy mới nhắc.' : 'Lịch của điện thoại sẽ nhắc bạn mỗi tuần, kể cả khi không mở app.'}
        {profile.remind && ' Đổi giờ thì xoá lịch cũ trong ứng dụng Lịch để khỏi bị nhắc hai lần.'}
      </p>
      {profile.remind && <button className="h-11 text-sm font-semibold text-ink-3" onClick={off}>Bỏ giờ nhắc trong app</button>}
    </Screen>
  );
}
