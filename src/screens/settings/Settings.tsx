import { useEffect } from 'react';
import { Screen, TopBar } from '../../ui';
import { AboutSettings } from './AboutSettings';
import { BackupSettings } from './BackupSettings';
import { InstallSettings } from './InstallSettings';
import { PrivacySettings } from './PrivacySettings';
import { SoundSettings } from './SoundSettings';
import { WorkoutSettings } from './WorkoutSettings';

/* ---------- #/settings, #/settings/data mở thẳng tới phần Dữ liệu ---------- */
export function SettingsPage({ section }: { section?: string }) {
  useEffect(() => { if (section) document.getElementById(`settings-${section}`)?.scrollIntoView(); }, [section]);
  return (
    <Screen>
      <TopBar title="Cài đặt" back="#/me" />
      <SoundSettings />
      <WorkoutSettings />
      <BackupSettings />
      <PrivacySettings />
      <InstallSettings />
      <AboutSettings />
    </Screen>
  );
}
