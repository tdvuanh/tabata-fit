import { useState } from 'react';
import { ghost } from '../ui';

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<'' | 'done' | 'failed'>('');
  // trình duyệt trong Zalo, Facebook có thể chặn clipboard, khi đó hiện link ra để người dùng tự chép
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState('done');
    } catch {
      setState('failed');
    }
  };
  return (
    <>
      <button className={ghost + ' h-13 w-full text-base'} onClick={() => void copy()}><span role="status">{state === 'done' ? 'Đã chép' : label}</span></button>
      {state === 'failed' && <p className="rounded-xl bg-surface-2 p-3 text-sm break-all select-all">{text}</p>}
    </>
  );
}
