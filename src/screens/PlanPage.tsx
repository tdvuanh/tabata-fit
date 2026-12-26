import { useState } from 'react';
import { actions, useData } from '../lib/store';
import { EQUIP_VI, type Equip, type Profile } from '../lib/plan';
import { LEVELS, type Level } from '../lib/level';
import { LEVEL_DAYS } from '../lib/program';
import { Tour } from '../components/Tour';
import { Footer, Screen, TopBar, field, go, primary } from '../ui';

const EQUIP: [Equip, string][] = [
  ['dumbbell', 'Một đôi tạ nhẹ, hoặc hai chai nước lớn để bắt đầu'],
  ['band', 'Dây dài hoặc dây vòng'],
];

/** Mốc theo số tháng đã tập của ACSM 2009: https://pubmed.ncbi.nlm.nih.gov/19204579/ */
const WHO: Record<Level, string> = {
  beginner: 'Chưa tập kháng lực bao giờ, hoặc đã nghỉ vài năm',
  intermediate: 'Đã tập đều chừng 6 tháng',
  expert: 'Đã tập đều nhiều năm',
};

const TOUR = [
  { target: 'level', text: 'Chọn mức của bạn, app dựa vào đây để chọn bài và số set. Phân vân giữa hai mức thì chọn mức thấp hơn.' },
  { target: 'equip', text: 'Chạm vào món bạn có ở nhà, có cả hai thì chọn cả hai. Chưa có gì cứ để nguyên, app chọn bài không cần dụng cụ.' },
  { target: 'days', text: 'Chọn số buổi bạn theo được mỗi tuần. Phân vân thì chọn số ít hơn, sau này đổi lại được.' },
  { target: 'health', text: 'Đọc kỹ đoạn này trước khi tập. Có bệnh nào trong đây thì hỏi bác sĩ trước đã.' },
  { target: 'submit', text: 'Chọn xong thì bấm đây, app đưa ra giáo án hợp với bạn.' },
];

/* ---------- #/plan: ba câu hỏi để app lên giáo án. #/profile: sửa lại chính các câu đó, thêm tên gọi ---------- */
export function PlanPage({ edit }: { edit?: boolean }) {
  const { profile, settings } = useData();
  const [name, setName] = useState(settings.userName);
  const [level, setLevel] = useState<Level>(profile?.level ?? 'beginner');
  const [equip, setEquip] = useState<Equip[]>(profile?.equip ?? []);
  const [days, setDays] = useState(profile?.days ?? 3);
  const choices = LEVEL_DAYS[level], perWeek = Math.min(Math.max(days, choices[0]), choices[1]);
  const opt = (on: boolean) => `rounded-2xl border p-4 text-left ${on ? 'border-work bg-work/10' : 'border-line bg-surface'}`;
  const toggle = (e: Equip) => setEquip((l) => (l.includes(e) ? l.filter((x) => x !== e) : [...l, e]));

  const next: Profile = { ...profile, level, equip, days: perWeek };
  const same = !!profile && profile.level === level && profile.days === perWeek && [...profile.equip].sort().join() === [...equip].sort().join();
  const save = () => {
    actions.setProfile(next);
    if (edit) actions.setSettings({ userName: name.trim() });
    // hồ sơ không đổi thì giáo án cũng không cần chọn lại
    go(edit && same ? '#/me' : '#/pick');
  };

  return (
    <Screen footer={
      <Footer>
        <button data-tour="submit" className={primary + ' w-full'} onClick={save}>{!edit ? 'Lên giáo án' : same ? 'Lưu' : 'Lưu và xem giáo án'}</button>
      </Footer>}>
      <TopBar title={edit ? 'Hồ sơ tập' : 'Lên giáo án'} back={edit ? '#/me' : profile ? '#/program' : '#/'} />
      {edit && (
        <label className="flex flex-col gap-2.5 text-[17px] font-bold">Tên gọi
          <input className={field + ' font-normal'} value={name} maxLength={40} autoComplete="given-name" onChange={(e) => setName(e.target.value)} />
        </label>
      )}
      <section data-tour="level" className="flex flex-col gap-2.5">
        <h2 className="text-[17px] font-bold">Bạn tập tới đâu rồi?</h2>
        {(Object.entries(LEVELS) as [Level, string][]).map(([k, label]) => (
          <button key={k} aria-pressed={level === k} className={opt(level === k)} onClick={() => setLevel(k)}>
            <span className="block font-semibold">{label}</span>
            <span className="text-[13px] text-ink-3">{WHO[k]}</span>
          </button>
        ))}
      </section>
      <section data-tour="equip" className="flex flex-col gap-2.5">
        <h2 className="text-[17px] font-bold">Ở nhà bạn có gì?</h2>
        <button aria-pressed={!equip.length} className={opt(!equip.length)} onClick={() => setEquip([])}>
          <span className="block font-semibold">Chưa có gì</span>
          <span className="text-[13px] text-ink-3">Tập bằng trọng lượng cơ thể, tường, khăn, khung cửa</span>
        </button>
        {EQUIP.map(([k, hint]) => (
          <button key={k} aria-pressed={equip.includes(k)} className={opt(equip.includes(k))} onClick={() => toggle(k)}>
            <span className="block font-semibold">{EQUIP_VI[k]}</span>
            <span className="text-[13px] text-ink-3">{hint}</span>
          </button>
        ))}
      </section>
      <section data-tour="days" className="flex flex-col gap-2.5">
        <h2 className="text-[17px] font-bold">Mỗi tuần tập mấy buổi?</h2>
        <div className="grid grid-cols-2 gap-2.5">
          {choices.map((n) => (
            <button key={n} aria-pressed={perWeek === n} className={opt(perWeek === n)} onClick={() => setDays(n)}>
              <span className="block tracking-tight text-[28px] leading-none font-bold">{n} buổi</span>
            </button>
          ))}
        </div>
        <p className="text-[13px] leading-relaxed text-ink-3">{perWeek > 3 ? 'Mỗi buổi tập một phần cơ thể, nên tập hai ngày liền nhau vẫn được.' : 'Mỗi buổi tập toàn thân, cách nhau ít nhất một ngày để cơ kịp hồi.'}</p>
      </section>
      <p data-tour="health" className="rounded-2xl bg-surface shadow-card p-4 text-[13px] leading-relaxed text-ink-2">
        Bạn có bệnh tim, huyết áp cao, đang mang thai, mới mổ hoặc hay đau ngực, chóng mặt khi vận động thì hỏi bác sĩ trước khi tập. Đang tập mà đau nhói ở khớp thì dừng bài đó lại.
      </p>
      {!edit && <Tour name="tourPlan" steps={TOUR} />}
      {edit && <p className="text-sm leading-relaxed text-ink-2">Đổi trình độ, dụng cụ hay số buổi thì app đề nghị giáo án hợp hơn. Bạn vẫn giữ được giáo án đang tập, chỉ có bài trong đó đổi theo mức mới. Lịch sử không mất.</p>}
    </Screen>
  );
}
