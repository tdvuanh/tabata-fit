import { useEffect, useState } from 'react';
import { activeLog } from '../../lib/plan';
import { useData } from '../../lib/store';
import { go } from '../../ui';
import { Done } from './Done';
import { Preview } from './Preview';
import { Session } from './Session';

/* ---------- #/workout: xem trước, tập, xong ---------- */
export function Workout() {
  const { profile, strength } = useData();
  const [doneId, setDoneId] = useState<string>();
  const active = activeLog(strength);
  const finished = strength.find((l) => l.id === doneId);
  useEffect(() => { if (!profile) go('#/plan'); }, [profile]);
  if (!profile) return null;
  if (finished) return <Done log={finished} />;
  if (active) return <Session log={active} profile={profile} onDone={() => setDoneId(active.id)} />;
  return <Preview profile={profile} logs={strength} />;
}
