export function ArtCredit() {
  return (
    <p className="text-center text-[11px] leading-relaxed text-ink-3">
      Hình minh hoạ từ <a className="underline" href="https://github.com/bryllim/workout-guide" target="_blank" rel="noreferrer">Workout Guide</a> của Bryl Lim,
      dựa trên <a className="underline" href="https://github.com/everkinetic/data" target="_blank" rel="noreferrer">Everkinetic</a>.
      Giấy phép <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>.
    </p>
  );
}

/** CC BY-SA bắt buộc ghi nguồn trong app, nên đừng xoá; đang đặt ở Cài đặt. */
export function BodyCredit() {
  const a = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noreferrer">{t}</a>;
  return (
    <p className="text-xs leading-relaxed text-ink-3">
      Mô hình 3D dựng từ {a('https://github.com/Z-Anatomy', 'Z-Anatomy')} (gốc từ BodyParts3D, © The Database Center for Life Science, CC BY 4.0),
      lớp mạc theo {a('https://github.com/nqwrc/3d-anatomy', 'nqwrc/3d-anatomy')}, khuôn mặt từ {a('https://github.com/makehumancommunity/makehuman', 'MakeHuman')} (CC0).
      Đã giản lược, gộp cơ và thêm khung xương cử động. Giấy phép {a('https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 4.0')}.
      Phần cơ tô màu là mức ước lượng để học.
    </p>
  );
}
