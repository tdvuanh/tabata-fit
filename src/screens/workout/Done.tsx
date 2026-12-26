import { Confetti } from '../../components/Confetti';
import { LogItems } from '../../components/LogItems';
import { recordsOf } from '../../lib/history';
import { setsDone, type StrengthLog } from '../../lib/plan';
import { reportText, setsLine } from '../../lib/report';
import { useData } from '../../lib/store';
import { Footer, Screen, primary } from '../../ui';
import { SendResult } from '../../components/SendResult';

export function Done({ log, program }: { log: StrengthLog; program?: string }) {
  const sets = setsDone(log);
  const records = recordsOf(useData().strength).get(log.id);
  return (
    <Screen footer={<Footer className="flex flex-col gap-3">
        {sets > 0 && <SendResult text={reportText(log, program)} tour />}
        <a href="#/" className={primary}>Về trang chính</a>
      </Footer>}>
      {sets > 0 && <Confetti />}
      <h1 className="pop tracking-tight text-[32px] leading-tight font-bold text-work">{sets ? 'Xong buổi!' : 'Đã đóng buổi'}</h1>
      <p className="text-sm text-ink-2">{sets ? `${setsLine(log)}. Buổi sau app tự chỉnh độ khó theo kết quả hôm nay.` : 'Buổi này chưa có set nào nên không tính vào tuần.'}</p>
      <div className="rounded-2xl bg-surface shadow-card"><LogItems log={log} records={records} /></div>
    </Screen>
  );
}
