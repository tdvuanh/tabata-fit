import type { ReactNode } from 'react';
import { LinkRow, listCard } from '../components/LinkRow';
import { Stat } from '../components/Stat';
import { useAccount } from '../lib/account';
import { backupStatus } from '../lib/backup';
import { bestSet, doneLogs, recordsOf, shortDate, weekStreak } from '../lib/history';
import { LEVELS } from '../lib/level';
import { EQUIP_VI, nameVi, setsDone, type Profile, type StrengthLog } from '../lib/plan';
import { activeProgram, perWeek, progress } from '../lib/program';
import { useData } from '../lib/store';
import { DOW, Icon, Screen, primary, standalone } from '../ui';

/* ---------- #/me: hồ sơ, lịch sử, cài đặt ---------- */
export function Me() {
  const { profile, strength, logs, settings } = useData();
  const done = doneLogs(strength);
  const dates = [...done, ...logs].map((l) => l.startedAt).sort();
  const { user } = useAccount();
  const backup = backupStatus(settings.lastBackupAt);
  const name = settings.userName.trim();
  const since = dates.length ? `tập từ ${new Date(dates[0]).toLocaleDateString('vi-VN')}` : 'chưa có buổi nào';

  return (
    <Screen nav="me">
      <div className="flex items-center gap-3.5">
        <span className="flex size-15 shrink-0 items-center justify-center rounded-full bg-work text-2xl font-bold text-white">{name ? [...name][0].toUpperCase() : <Icon name="me" size={28} />}</span>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[22px] font-bold">{name || 'Hồ sơ của bạn'}</h1>
          <p className="text-sm text-ink-2 first-letter:uppercase">{profile?.level ? `${LEVELS[profile.level]}, ${since}` : since}</p>
        </div>
        {profile && <a href="#/profile" aria-label="Sửa hồ sơ" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface shadow-card"><Icon name="edit" size={18} /></a>}
      </div>

      <div className="grid shrink-0 grid-cols-3 gap-2.5">
        <Stat value={dates.length} label="buổi đã tập" />
        <Stat value={done.reduce((n, l) => n + setsDone(l), 0)} label="set đã xong" />
        <Stat value={weekStreak(dates)} label="tuần liền" />
      </div>

      <Section title="Lịch sử">
        <LinkRow href="#/history" icon="cal" label="Buổi tập" hint={dates.length ? `Gần nhất: ${shortDate(dates.at(-1)!)}` : 'Tập xong buổi đầu là thấy ở đây'} />
        <LinkRow href="#/progress" icon="dumbbell" label="Mức tạ" hint={latestRecord(done) ?? 'Mỗi bài tập được bao nhiêu, tăng ra sao'} />
      </Section>

      {profile ? <ProfileRows profile={profile} /> : (
        <section className="flex flex-col gap-3 rounded-3xl bg-surface shadow-card p-5">
          <h2 className="text-[17px] font-bold">Chưa có hồ sơ tập</h2>
          <p className="text-sm leading-relaxed text-ink-2">Trả lời ba câu về trình độ, dụng cụ và số buổi, app lên giáo án cho bạn.</p>
          <a href="#/plan" className={primary}>Bắt đầu</a>
        </section>
      )}

      <Section title="Ứng dụng">
        <LinkRow href="#/account" icon="me" label="Tài khoản" hint={user ? user.email : 'Đăng nhập để đổi máy không mất buổi tập'} />
        <LinkRow href="#/settings" icon="sound" label="Âm thanh và màn hình" />
        <LinkRow href="#/settings/data" icon="save" label="Sao lưu dữ liệu" hint={backup.text} warn={backup.old && !user} />
        {!standalone && <LinkRow href="#/settings/install" icon="phone" label="Cài ra màn hình chính" />}
        <LinkRow href="#/settings/about" icon="book" label="Giới thiệu và hướng dẫn" />
      </Section>
    </Screen>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex shrink-0 flex-col gap-2.5">
      <h2 className="text-[17px] font-bold">{title}</h2>
      <div className={listCard}>{children}</div>
    </section>
  );
}

function ProfileRows({ profile }: { profile: Profile }) {
  const { programs, strength } = useData();
  const program = activeProgram(profile, programs);
  const { week, over } = progress(program, profile, strength);
  const equip = profile.equip.map((e) => EQUIP_VI[e]).join(', ');
  return (
    <Section title="Hồ sơ tập">
      <LinkRow href="#/profile" label="Trình độ" value={profile.level ? LEVELS[profile.level] : 'Chưa chọn'} />
      <LinkRow href="#/profile" label="Dụng cụ" value={equip || 'Chưa có gì'} />
      <LinkRow href="#/profile" label="Số buổi" value={`${perWeek(program, profile)} buổi một tuần`} />
      <LinkRow href={`#/program/${program.id}`} label="Giáo án" value={`${program.name}, ${over ? 'đã xong' : `tuần ${week}/${program.weeks}`}`} />
      <LinkRow href="#/remind" label="Nhắc tập" value={profile.remind ? `${profile.remind.days.map((n) => DOW[n - 1]).join(' ')}, ${profile.remind.time}` : 'Chưa đặt'} />
    </Section>
  );
}

/** "Squat ôm tạ lên 10 kg" của lần lên tạ gần nhất. */
function latestRecord(logs: StrengthLog[]): string | undefined {
  const [id, slugs] = [...recordsOf(logs)].sort(([a], [b]) => at(logs, a) - at(logs, b)).at(-1) ?? [];
  if (!id || !slugs) return;
  const slug = [...slugs][0];
  const sets = logs.find((l) => l.id === id)!.items.filter((i) => i.slug === slug).flatMap((i) => i.done);
  return `${nameVi(slug)} lên ${bestSet(sets).kg} kg ngày ${shortDate(logs.find((l) => l.id === id)!.startedAt)}`;
}
const at = (logs: StrengthLog[], id: string) => logs.findIndex((l) => l.id === id);
