import { LogItems } from '../../components/LogItems';
import { setsDone, type StrengthLog } from '../../lib/plan';
import { reportText, spentMinutes } from '../../lib/report';
import { Footer, Screen, primary } from '../../ui';
import { SendResult } from './SendResult';

export function Done({ log, program }: { log: StrengthLog; program?: string }) {
  const sets = setsDone(log);
  return (
    <Screen footer={<Footer className="flex flex-col gap-3">
        {sets > 0 && <SendResult text={reportText(log, program)} />}
        <a href="#/" className={primary}>Về trang chính</a>
      </Footer>}>
      <h1 className="font-num text-[40px] leading-none font-extrabold text-work uppercase">{sets ? 'Xong buổi!' : 'Đã đóng buổi'}</h1>
      <p className="text-sm text-ink-2">{sets ? `${sets} set trong ${spentMinutes(log)} phút. Buổi sau app tự chỉnh độ khó theo kết quả hôm nay.` : 'Buổi này chưa có set nào nên không tính vào tuần.'}</p>
      <LogItems log={log} />
    </Screen>
  );
}
