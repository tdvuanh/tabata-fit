import { useState, type FormEvent } from 'react';
import { parseCode } from '../lib/member';
import { field, ghost, go } from '../ui';

/** App đã cài trên iPhone không mở được link từ Zalo và lưu tách với Safari, nên phải có chỗ dán. */
export function MemberLinkForm() {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const code = parseCode(text);
    if (code) go(`#/hv/${code}`); // sang màn xin phép, chưa gửi gì
    else setError('Chưa thấy mã trong link. Bạn chép lại cả link câu lạc bộ gửi nhé.');
  };
  return (
    <form className="flex flex-col gap-2" onSubmit={submit}>
      <label htmlFor="member-link" className="text-[13px] font-semibold">Hội viên Sức Sống Mới: dán link câu lạc bộ gửi</label>
      <div className="flex gap-2">
        <input id="member-link" className={field} value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" autoCapitalize="off" />
        <button className={ghost + ' h-12 shrink-0'}>Tiếp</button>
      </div>
      {error && <p role="alert" className="text-xs text-prep">{error}</p>}
    </form>
  );
}
