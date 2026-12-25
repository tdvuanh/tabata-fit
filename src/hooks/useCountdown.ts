import { useEffect, useEffectEvent, useState } from 'react';
import { beep, buzz } from '../lib/audio';

/** Đếm lùi từ lúc component hiện ra, bíp ở 3 giây cuối. Tính theo mốc thời gian nên khoá màn hình rồi mở lại vẫn đúng. */
export function useCountdown(seconds: number, onEnd: () => void) {
  const [until, setUntil] = useState(() => Date.now() + seconds * 1000);
  const [left, setLeft] = useState(seconds);
  const end = useEffectEvent(onEnd);
  useEffect(() => {
    let last = -1;
    const timer = setInterval(() => {
      const now = Math.max(0, Math.ceil((until - Date.now()) / 1000));
      if (now === last) return;
      last = now;
      setLeft(now);
      if (now > 3) return;
      beep(now === 0);
      if (now > 0) return;
      clearInterval(timer);
      buzz();
      end();
    }, 200);
    return () => clearInterval(timer);
  }, [until]);
  const extend = (sec: number) => { setUntil(until + sec * 1000); setLeft(left + sec); };
  return { left, extend };
}
