import { useState } from 'react';
import { Tour } from './Tour';
import { ghost } from '../ui';

const TOUR = [{ target: 'send', text: 'Muốn người hướng dẫn xem kết quả thì bấm đây rồi chọn Zalo. App soạn sẵn tin, bạn chỉ việc gửi.' }];

/** Mở bảng chia sẻ của máy để gửi qua Zalo; máy không có thì chép sẵn, không chép được thì hiện chữ để tự chép. */
export function SendResult({ text, tour }: { text: string; tour?: boolean }) {
  const [state, setState] = useState<'idle' | 'copied' | 'manual'>('idle');
  const send = async () => {
    try {
      if (navigator.share) return await navigator.share({ text });
    } catch (e) {
      if ((e as Error).name === 'AbortError') return; // người tập tự đóng bảng chia sẻ
    }
    try {
      await navigator.clipboard.writeText(text);
      setState('copied');
    } catch {
      setState('manual');
    }
  };
  return (
    <>
      <button data-tour="send" className={ghost + ' h-13'} onClick={send}>Gửi kết quả</button>
      {tour && <Tour name="tourSend" steps={TOUR} />}
      {state === 'copied' && <p className="text-center text-sm text-ink-2" role="status">Đã chép. Mở Zalo, dán vào ô tin nhắn rồi gửi.</p>}
      {state === 'manual' && (
        <label className="flex flex-col gap-1.5 text-sm text-ink-2">Giữ vào ô dưới để chép, rồi dán vào Zalo
          <textarea readOnly rows={6} value={text} onFocus={(e) => e.target.select()} className="w-full rounded-xl border border-line bg-surface p-3 text-base text-ink" />
        </label>
      )}
    </>
  );
}
