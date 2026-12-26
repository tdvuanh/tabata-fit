import { useSyncExternalStore, type ReactNode } from 'react';
import { Icon, isIOS, primary } from '../ui';

type InstallEvent = Event & { prompt: () => Promise<void> };
let installEvent: InstallEvent | undefined;
const listeners = new Set<() => void>();
const set = (e?: InstallEvent) => { installEvent = e; listeners.forEach((l) => l()); };
// Chrome báo sự kiện này một lần lúc mở trang, nên phải nghe từ đầu
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); set(e as InstallEvent); });
addEventListener('appinstalled', () => set());

const isSafari = isIOS && !/CriOS|FxiOS|EdgiOS/.test(navigator.userAgent);
const share = <>Bấm nút Chia sẻ <Icon name="share" size={20} /></>;

// Safari iOS 26 giấu nút Chia sẻ trong nút ba chấm, theo bài thử trên máy thật:
// https://viblo.asia/p/lam-sao-de-nguoi-dung-iphone-them-web-app-pwa-vao-man-hinh-chinh-nhung-gi-minh-rut-ra-khi-thu-tren-may-that-pPLkNa0ZJRZ
const STEPS: [title: ReactNode, hint?: string][] = isIOS
  ? [
    isSafari ? [share, 'Không thấy thì bấm nút ba chấm ở góc dưới bên phải, rồi chọn Chia sẻ.'] : [share, 'Nút nằm trên thanh địa chỉ.'],
    ['Chọn "Thêm vào Màn hình chính"', 'Vuốt lên để tìm. Không có thì bấm nút ba chấm trong bảng vừa hiện.'],
    ['Bấm Thêm', 'Rồi mở GymBub từ màn hình chính và đăng nhập ở đó.'],
  ]
  : [
    ['Mở menu trình duyệt', 'Thường là nút ba chấm ở góc trên bên phải.'],
    ['Chọn "Thêm vào màn hình chính" hoặc "Cài đặt ứng dụng"'],
  ];

/** Chrome cho cài thẳng thì hiện nút, không thì chỉ từng bước. */
export function InstallGuide() {
  const event = useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => installEvent);
  if (event) return <button className={primary + ' w-full'} onClick={() => void event.prompt()}>Cài app</button>;
  return (
    <ol className="flex flex-col gap-3">
      {STEPS.map(([title, hint], i) => (
        <li key={i} className="flex gap-3">
          <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full bg-work text-sm font-bold text-white">{i + 1}</span>
          <span className="flex flex-col gap-0.5">
            <span className="flex items-center gap-1.5 text-base leading-7 font-semibold">{title}</span>
            {hint && <span className="text-sm leading-relaxed text-ink-2">{hint}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}
