import { LogItems } from '../../components/LogItems';
import { SendResult } from '../../components/SendResult';
import { longDate } from '../../lib/history';
import { activeLog, type StrengthLog } from '../../lib/plan';
import { BUILT_IN, findProgram } from '../../lib/program';
import { reportText, setsLine, spentMinutes } from '../../lib/report';
import { actions, useData, type SessionLog } from '../../lib/store';
import { Icon, ghost } from '../../ui';

const card = 'shrink-0 rounded-2xl bg-surface shadow-card';

/** Một buổi kháng lực, bấm vào để xem từng bài, gửi lại hoặc xoá. */
export function SessionCard({ log, records, open }: { log: StrengthLog; records?: Set<string>; open: boolean }) {
  const { programs, strength } = useData();
  const program = findProgram(log.program ?? BUILT_IN[0].id, programs)?.name;
  const running = activeLog(strength)?.id === log.id;
  const remove = () => {
    if (confirm(`Xoá buổi ${log.day} ${longDate(log.startedAt)}? Không lấy lại được, và buổi sau app chỉnh mức theo những buổi còn lại.`)) actions.deleteStrength(log.id);
  };
  return (
    <details open={open} className={`group ${card}`}>
      <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-[15px] font-bold first-letter:uppercase">{longDate(log.startedAt)}, buổi {log.day}</span>
          <span className="text-[13px] text-ink-3">{program ?? 'Giáo án đã xoá'}, {setsLine(log)}</span>
          {!!records?.size && <span className="text-xs font-semibold text-work group-open:hidden">Có bài lên mức tạ mới</span>}
        </span>
        <span className="rotate-90 text-ink-3 group-open:-rotate-90"><Icon name="next" size={18} /></span>
      </summary>
      <div className="border-t border-surface-2">
        <LogItems log={log} records={records} />
        {running ? <p className="px-4 pb-4 text-sm text-ink-2">Buổi này đang tập dở, vào Hôm nay để tập tiếp.</p> : (
          <div className="flex flex-col gap-2 p-3 pt-1">
            <SendResult text={reportText(log, program)} />
            <button className={ghost + ' text-danger'} onClick={remove}>Xoá buổi này</button>
          </div>
        )}
      </div>
    </details>
  );
}

export function TabataCard({ log }: { log: SessionLog }) {
  const name = useData().sets.find((s) => s.id === log.setId)?.name ?? 'set đã xoá';
  return (
    <div className={`flex flex-col gap-0.5 px-4 py-3 ${card}`}>
      <span className="text-[15px] font-bold first-letter:uppercase">{longDate(log.startedAt)}, Tabata</span>
      <span className="text-[13px] text-ink-3">{name}, {log.roundsDone}/{log.roundsTotal} hiệp trong {spentMinutes(log)} phút</span>
    </div>
  );
}
