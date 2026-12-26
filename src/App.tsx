import { useEffect, useRef, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { inApp, standalone, useRoute } from './ui';
import { useData } from './lib/store';
import { hasSession, useAccount } from './lib/account';
import { hasData } from './lib/sync';
import { Intro } from './screens/Intro';
import { Home } from './screens/Home';
import { Run } from './screens/Run';
import { Builder } from './screens/Builder';
import { Sets } from './screens/Sets';
import { ExerciseDetail, Library } from './screens/Library';
// Hẹn giờ cho từng set Tabata vẫn ẩn (Schedule.tsx). Nhắc giờ tập kháng lực ở Remind.tsx.
import { Explore } from './screens/Explore';
import { Remind } from './screens/Remind';
import { SettingsPage } from './screens/settings/Settings';
import { MemberLink } from './screens/MemberLink';
import { AccountPage } from './screens/Account';
import { Login } from './screens/Login';
import { OpenOutside } from './screens/OpenOutside';
import { Me } from './screens/Me';
import { History } from './screens/history/History';
import { LiftDetail, Lifts } from './screens/history/Lifts';
import { BodyPage } from './screens/BodyPage';
import { ProgramList } from './screens/program/ProgramList';
import { PickProgram } from './screens/program/PickProgram';
import { ProgramDetail } from './screens/program/ProgramDetail';
import { ProgramEditor } from './screens/program/ProgramEditor';
import { PlanPage } from './screens/PlanPage';
import { Workout } from './screens/workout/Workout';

export function App() {
  const [page, id] = useRoute();
  const data = useData();
  const account = useAccount();
  // máy đã có buổi tập từ trước khi bắt đăng nhập thì vẫn vào được như cũ
  const locked = !account.user && !hasSession() && !hasData(data);
  const reg = useRef<ServiceWorkerRegistration>(undefined);
  const [latest, setLatest] = useState<string>();
  const { needRefresh: [needRefresh], updateServiceWorker } = useRegisterSW({ onRegisteredSW: (_, r) => { reg.current = r; } });
  useEffect(() => {
    // iOS PWA ít khi tự kiểm tra SW mới, nên mỗi lần mở/quay lại app thì so version với server
    const check = () => {
      if (document.visibilityState !== 'visible') return;
      fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.version && d.version !== __APP_VERSION__) { setLatest(d.version); void reg.current?.update(); }
        })
        .catch(() => {}); // offline thì bỏ qua
    };
    check();
    document.addEventListener('visibilitychange', check);
    return () => document.removeEventListener('visibilitychange', check);
  }, []);
  // SW mới cài xong (needRefresh) mới kích hoạt được; không có SW thì reload là đủ
  const ready = needRefresh || !navigator.serviceWorker?.controller;
  const view =
    locked && inApp ? <OpenOutside />
    : page === 'hv' ? <MemberLink key={id} code={id} />
    // mở từ màn hình chính là đã xem giới thiệu bên trình duyệt; vừa từ Google về cũng vậy
    : page === 'intro' || (locked && !data.settings.introDone && !standalone && !account.returning) ? <Intro />
    : locked ? <Login />
    : page === 'run' && id ? <Run key={id} setId={id} />
    : page === 'edit' ? <Builder key={id ?? 'new'} setId={id} />
    : page === 'sets' ? <Sets />
    : page === 'library' ? (id ? <ExerciseDetail key={id} slug={id} /> : <Library />)
    : page === 'explore' ? <Explore />
    : page === 'remind' ? <Remind />
    : page === 'body' ? <BodyPage />
    : page === 'program' ? (id ? <ProgramDetail key={id} id={id} /> : <ProgramList />)
    : page === 'program-edit' ? <ProgramEditor key={id ?? 'new'} id={id} />
    : page === 'plan' ? <PlanPage />
    : page === 'pick' ? <PickProgram />
    : page === 'workout' ? <Workout />
    : page === 'progress' ? (id ? <LiftDetail key={id} slug={id} /> : <Lifts />)
    : page === 'history' ? <History />
    : page === 'me' ? <Me />
    : page === 'profile' ? <PlanPage edit />
    : page === 'account' ? <AccountPage />
    : page === 'settings' ? <SettingsPage section={id} />
    : <Home />;
  return (
    <>
      {view}
      {(needRefresh || latest) && page !== 'run' && page !== 'workout' && (
        <div role="status" className="fixed inset-x-4 bottom-24 mx-auto flex max-w-md items-center gap-3 rounded-2xl bg-surface shadow-card p-3 shadow-lg">
          <span className="flex-1 text-sm">Có bản mới{latest ? ` v${latest}` : ''} của app. Bạn đang dùng v{__APP_VERSION__}.</span>
          <button className="h-11 rounded-full bg-work px-4 text-sm font-bold text-white disabled:opacity-50" disabled={!ready} onClick={() => (needRefresh ? updateServiceWorker(true) : location.reload())}>
            {ready ? 'Cập nhật' : 'Đang tải…'}
          </button>
        </div>
      )}
    </>
  );
}
