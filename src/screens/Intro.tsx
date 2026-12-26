import { useRef, useState } from 'react';
import { CopyButton } from '../components/CopyButton';
import { InstallGuide } from '../components/InstallGuide';
import { memberCode } from '../lib/member';
import { actions } from '../lib/store';
import { ghost, go, isIOS, primary, standalone } from '../ui';

interface Slide { image: string; title: string; text: string; points?: string[] }

const SLIDES: Slide[] = [
  { image: 'intro/tap.png', title: 'GymBub, trợ lý tập luyện cá nhân',
    text: 'App lên sẵn từng buổi tập kháng lực, tức là tập cho cơ khoẻ bằng sức nặng cơ thể, dây hoặc tạ. Bạn chỉ việc mở ra và làm theo.' },
  { image: 'intro/co-the.png', title: 'Giúp bạn tự tập được', text: '',
    points: ['Biết hôm nay tập bài gì, mấy set, nghỉ bao lâu', 'Nhìn mô hình 3D để làm theo và biết đang tập cơ nào', 'Ghi lại từng buổi, buổi sau tự tăng hoặc giảm mức', 'Gửi kết quả cho người hướng dẫn qua Zalo'] },
  { image: 'intro/nguoi-moi.png', title: 'Dành cho người mới', text: '',
    points: ['Chưa tập bao giờ cũng bắt đầu được', 'Tập ở nhà, chưa có dụng cụ vẫn tập được', 'Mỗi tuần 2 hoặc 3 buổi, mỗi buổi chừng nửa tiếng'] },
];

const COUNT = SLIDES.length + (standalone ? 0 : 1);

/** Giới thiệu app: làm gì, giúp được gì, cho ai, rồi cách đưa ra màn hình chính. Hiện ở lần mở đầu tiên, xem lại từ Cài đặt (#/intro). */
export function Intro() {
  const [index, setIndex] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const last = index === COUNT - 1;
  // iPhone: việc chính ở trang cuối là cài app rồi mở từ màn hình chính, nên nút đi tiếp để nhạt
  const onlyLater = last && isIOS && !standalone;
  const show = (i: number) => strip.current!.scrollTo({ left: i * strip.current!.clientWidth, behavior: 'smooth' });
  // chưa đăng nhập thì App tự hiện màn đăng nhập
  const finish = () => { actions.setSettings({ introDone: true }); go('#/'); };
  return (
    <div className="mx-auto flex h-full max-w-md flex-col pt-[calc(env(safe-area-inset-top)+12px)] pb-[max(20px,env(safe-area-inset-bottom))]">
      <div className="flex h-11 shrink-0 justify-end px-5">
        {!last && <button className="h-11 px-2 text-sm font-semibold text-ink-3" onClick={() => show(COUNT - 1)}>Bỏ qua</button>}
      </div>
      <div ref={strip} onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overflow-y-hidden [scrollbar-width:none]">
        {SLIDES.map((s, i) => <SlideView key={s.title} slide={s} hidden={i !== index} />)}
        {!standalone && <InstallSlide hidden={!last} />}
      </div>
      <div className="flex shrink-0 flex-col gap-5 px-5 pt-4">
        <div className="flex justify-center gap-2" role="img" aria-label={`Trang ${index + 1} trên ${COUNT}`}>
          {Array.from({ length: COUNT }, (_, i) => <span key={i} className={`h-2 rounded-full transition-all ${i === index ? 'w-6 bg-work' : 'w-2 bg-line'}`} />)}
        </div>
        <button className={onlyLater ? ghost + ' h-13 text-base' : primary} onClick={() => (last ? finish() : show(index + 1))}>{!last ? 'Tiếp' : onlyLater ? 'Để sau, dùng trên trình duyệt' : 'Xong'}</button>
      </div>
    </div>
  );
}

function InstallSlide({ hidden }: { hidden: boolean }) {
  const code = memberCode();
  return (
    <section inert={hidden} className="flex w-full shrink-0 snap-center snap-always flex-col gap-5 overflow-y-auto px-5">
      <div className="flex shrink-0 items-center gap-4">
        <img src="icon-192.png" alt="" className="size-16 shrink-0 rounded-2xl shadow-card" />
        <h1 className="tracking-tight text-2xl leading-tight font-bold">Đưa GymBub ra màn hình chính</h1>
      </div>
      <p className="shrink-0 text-base leading-relaxed text-ink-2">Lần sau chạm vào biểu tượng là tập, không phải tìm lại link.</p>
      {/* iPhone: app đã cài không thấy mã hội viên vừa lưu trong Safari */}
      {isIOS && code && (
        <div className="flex shrink-0 flex-col gap-2">
          <p className="text-base leading-relaxed text-ink-2">Bạn là hội viên Sức Sống Mới: chép link này trước, lát nữa dán vào màn đăng nhập của app.</p>
          <CopyButton text={`${location.origin}/#/hv/${code}`} label="Chép link hội viên" />
        </div>
      )}
      <div className="shrink-0 rounded-2xl bg-surface p-4 shadow-card"><InstallGuide /></div>
    </section>
  );
}

function SlideView({ slide, hidden }: { slide: Slide; hidden: boolean }) {
  return (
    <section aria-hidden={hidden} className="flex w-full shrink-0 snap-center snap-always flex-col gap-4 overflow-y-auto px-5">
      <img src={slide.image} alt="" className="min-h-40 w-full flex-1 basis-0 rounded-3xl bg-leaf object-contain p-4" />
      <h1 className="shrink-0 tracking-tight text-[28px] leading-tight font-bold">{slide.title}</h1>
      {slide.text && <p className="shrink-0 text-base leading-relaxed text-ink-2">{slide.text}</p>}
      {slide.points && (
        <ul className="flex shrink-0 flex-col gap-2.5">
          {slide.points.map((p) => <li key={p} className="flex gap-3 text-base leading-snug text-ink-2"><span className="mt-2 size-2 shrink-0 rounded-full bg-work" />{p}</li>)}
        </ul>
      )}
    </section>
  );
}
