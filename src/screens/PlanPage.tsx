import { useState } from 'react';
import { actions, useData } from '../lib/store';
import type { Equip } from '../lib/plan';
import { activeProgram } from '../lib/program';
import { Tour } from '../components/Tour';
import { Footer, Screen, TopBar, go, primary } from '../ui';

const EQUIP: [Equip, string, string][] = [
  ['dumbbell', 'Tạ đơn', 'Một đôi tạ nhẹ, hoặc hai chai nước lớn để bắt đầu'],
  ['band', 'Dây kháng lực', 'Dây dài hoặc dây vòng'],
];

const TOUR = [
  { target: 'equip', text: 'Chạm vào món bạn có ở nhà, có cả hai thì chọn cả hai. Chưa có gì cứ để nguyên, app chọn bài không cần dụng cụ.' },
  { target: 'days', text: 'Chọn số buổi bạn theo được mỗi tuần. Mới tập thì 2 buổi cũng đủ, sau này đổi lại được.' },
  { target: 'health', text: 'Đọc kỹ đoạn này trước khi tập. Có bệnh nào trong đây thì hỏi bác sĩ trước đã.' },
  { target: 'submit', text: 'Chọn xong thì bấm đây để qua bước chọn giáo án.' },
];

/* ---------- #/plan: hai câu hỏi để app chọn bài ---------- */
export function PlanPage() {
  const { profile, programs, strength } = useData();
  // người chưa chọn giáo án và chưa tập buổi nào thì chọn giáo án ở bước kế tiếp
  const first = !profile?.program && !strength.length;
  const program = activeProgram(profile, programs);
  const [equip, setEquip] = useState<Equip[]>(profile?.equip ?? []);
  const [days, setDays] = useState(profile?.days ?? 3);
  const opt = (on: boolean) => `rounded-2xl border p-4 text-left ${on ? 'border-work bg-work/10' : 'border-line bg-surface'}`;
  const toggle = (e: Equip) => setEquip((l) => (l.includes(e) ? l.filter((x) => x !== e) : [...l, e]));

  return (
    <Screen footer={
      <Footer>
        <button data-tour="submit" className={primary + ' w-full'} onClick={() => { actions.setProfile({ ...profile, equip, days }); go(first ? '#/pick' : '#/'); }}>{first ? 'Tiếp, chọn giáo án' : 'Lưu'}</button>
      </Footer>}>
      <TopBar title="Dụng cụ và lịch tập" back="#/" />
      <section data-tour="equip" className="flex flex-col gap-2.5">
        <h2 className="text-[17px] font-bold">Ở nhà bạn có gì?</h2>
        <button aria-pressed={!equip.length} className={opt(!equip.length)} onClick={() => setEquip([])}>
          <span className="block font-semibold">Chưa có gì</span>
          <span className="text-[13px] text-ink-3">Tập bằng trọng lượng cơ thể, tường, khăn, khung cửa</span>
        </button>
        {EQUIP.map(([k, t, hint]) => (
          <button key={k} aria-pressed={equip.includes(k)} className={opt(equip.includes(k))} onClick={() => toggle(k)}>
            <span className="block font-semibold">{t}</span>
            <span className="text-[13px] text-ink-3">{hint}</span>
          </button>
        ))}
      </section>
      {program.perWeek ? <p className="text-sm text-ink-2">{program.name}: {program.perWeek} buổi mỗi tuần, theo giáo án.</p> : <section data-tour="days" className="flex flex-col gap-2.5">
        <h2 className="text-[17px] font-bold">Mỗi tuần tập mấy buổi?</h2>
        <div className="grid grid-cols-2 gap-2.5">
          {[2, 3].map((n) => (
            <button key={n} aria-pressed={days === n} className={opt(days === n)} onClick={() => setDays(n)}>
              <span className="block tracking-tight text-[28px] leading-none font-bold">{n} buổi</span>
            </button>
          ))}
        </div>
        <p className="text-[13px] leading-relaxed text-ink-3">Mỗi buổi tập toàn thân, cách nhau ít nhất một ngày để cơ kịp hồi.</p>
      </section>}
      <p data-tour="health" className="rounded-2xl bg-surface shadow-card p-4 text-[13px] leading-relaxed text-ink-2">
        Bạn có bệnh tim, huyết áp cao, đang mang thai, mới mổ hoặc hay đau ngực, chóng mặt khi vận động thì hỏi bác sĩ trước khi tập. Đang tập mà đau nhói ở khớp thì dừng bài đó lại.
      </p>
      <Tour name="tourPlan" steps={TOUR} />
    </Screen>
  );
}
