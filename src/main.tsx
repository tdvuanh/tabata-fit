import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { App } from './App';
import { preloadBody } from './hooks/useBodyViewer';
import { startAccount } from './lib/account';
import { startAnalytics } from './lib/analytics';
import { startMemberReport } from './lib/member';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

startAnalytics();
startMemberReport();
startAccount();

// buổi tập nào cũng dùng mô hình 3D, nên tải ngầm ngay khi trang đầu đã hiện xong
addEventListener('load', preloadBody, { once: true });

// ask the browser not to evict our localStorage under storage pressure
void navigator.storage?.persist?.();
