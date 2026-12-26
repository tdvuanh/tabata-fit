import { CopyButton } from '../components/CopyButton';
import { Screen, isIOS } from '../ui';

const browser = isIOS ? 'Safari' : 'Chrome';

/* ---------- mở link trong Zalo, Facebook: không đăng nhập Google và không cài được, nên chỉ sang trình duyệt ---------- */
export function OpenOutside() {
  return (
    <Screen>
      <img src="intro/tap.png" alt="" className="h-36 w-full shrink-0 rounded-3xl bg-leaf object-contain p-4" />
      <h1 className="text-[28px] leading-tight font-bold tracking-tight">Mở GymBub bằng {browser}</h1>
      <p className="text-base leading-relaxed text-ink-2">Bạn đang xem trong một app khác, ở đây không đăng nhập và không cài GymBub được.</p>
      <section className="flex flex-col gap-2 rounded-2xl bg-surface p-4 shadow-card">
        <h2 className="text-[17px] font-bold">Cách 1</h2>
        <p className="text-base leading-relaxed text-ink-2">Bấm nút ba chấm ở góc màn hình, rồi chọn mở bằng trình duyệt hoặc {browser}.</p>
      </section>
      <section className="flex flex-col gap-3 rounded-2xl bg-surface p-4 shadow-card">
        <h2 className="text-[17px] font-bold">Cách 2</h2>
        <p className="text-base leading-relaxed text-ink-2">Chép link, mở {browser} rồi dán vào thanh địa chỉ.</p>
        <CopyButton text={location.href} label="Chép link" />
      </section>
    </Screen>
  );
}
