import { LogItems } from '../../components/LogItems';
import { setsDone, type StrengthLog } from '../../lib/plan';
import { Footer, Screen, primary } from '../../ui';

export function Done({ log }: { log: StrengthLog }) {
  const sets = setsDone(log);
  const spent = Math.max(1, Math.round((Date.parse(log.finishedAt!) - Date.parse(log.startedAt)) / 6e4));
  return (
    <Screen footer={<Footer><a href="#/" className={primary}>Về trang chính</a></Footer>}>
      <h1 className="font-num text-[40px] leading-none font-extrabold text-work uppercase">{sets ? 'Xong buổi!' : 'Đã đóng buổi'}</h1>
      <p className="text-sm text-ink-2">{sets ? `${sets} set trong ${spent} phút. Buổi sau app tự chỉnh độ khó theo kết quả hôm nay.` : 'Buổi này chưa có set nào nên không tính vào tuần.'}</p>
      <LogItems log={log} />
    </Screen>
  );
}
