import { LogItems } from '../../components/LogItems';
import { setsDone, type StrengthLog } from '../../lib/plan';
import { reportText, setsLine } from '../../lib/report';
import { Footer, Screen, primary } from '../../ui';
import { SendResult } from '../../components/SendResult';

export function Done({ log, program }: { log: StrengthLog; program?: string }) {
  const sets = setsDone(log);
  return (
    <Screen footer={<Footer className="flex flex-col gap-3">
        {sets > 0 && <SendResult text={reportText(log, program)} tour />}
        <a href="#/" className={primary}>Về trang chính</a>
      </Footer>}>
      <h1 className="tracking-tight text-[32px] leading-tight font-bold text-work">{sets ? 'Xong buổi!' : 'Đã đóng buổi'}</h1>
      <p className="text-sm text-ink-2">{sets ? `${setsLine(log)}. Buổi sau app tự chỉnh độ khó theo kết quả hôm nay.` : 'Buổi này chưa có set nào nên không tính vào tuần.'}</p>
      <div className="rounded-2xl bg-surface shadow-card"><LogItems log={log} /></div>
    </Screen>
  );
}
