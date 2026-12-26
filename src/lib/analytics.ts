import { inject, pageview } from '@vercel/analytics';

// Vercel chỉ biết bốn mốc này, gửi như lượt xem trang vì gói miễn phí không có custom event.
// Không gửi từng màn: hạn mức tính theo tháng, hết là Vercel ngừng đếm.
type Mark = '/lan-dau' | '/quay-lai' | '/bat-dau-tap' | '/xong-buoi-tap';

const KEY = 'gymbub:ngay-dau';
let countedOn = '';

export const mark = (path: Mark) => pageview({ route: path, path });

/** Mỗi ngày Vercel xem một người là khách mới, nên máy tự nhớ ngày mở đầu tiên để tách người mới với người quay lại. */
export function markOpen(today = new Date().toDateString()) {
  if (countedOn === today) return;
  countedOn = today;
  let first: string | null = null;
  try {
    first = localStorage.getItem(KEY);
    if (!first) localStorage.setItem(KEY, today);
  } catch {
    /* máy chặn lưu trữ thì tính là lần đầu */
  }
  mark(first && first !== today ? '/quay-lai' : '/lan-dau');
}

export function startAnalytics() {
  if (!import.meta.env.PROD) return;
  // bỏ phần sau dấu ? và #, không thì Vercel nhận cả mã đăng nhập, tên màn và mã giáo án đang mở
  inject({ disableAutoTrack: true, beforeSend: (e) => ({ ...e, url: e.url.split(/[?#]/)[0] }) }, import.meta.env.VITE_VERCEL_OBSERVABILITY_CLIENT_CONFIG);
  markOpen();
  // app cài trên điện thoại thường mở lại từ nền chứ không tải lại trang
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') markOpen(); });
}
