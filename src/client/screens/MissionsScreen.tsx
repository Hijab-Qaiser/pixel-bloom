import { useState } from 'react';
import { ITEMS, MISSION_SCOPES, type MissionScope } from '../../shared/game';
import type { MissionView } from '../../shared/missions';
import { claimableCount } from '../../shared/player';
import { formatTimeLeft } from '../../shared/time';
import { useNow } from '../app/hooks';
import { usePlayer } from '../app/playerContext';
import { BottomBar, ScreenHeader, ScreenLayout, type Tab } from '../components/ScreenLayout';
import { AlertDot, ItemIcon, PendingTag, PixelButton, UiIcon } from '../components/ui';

const SCOPE_LABEL: Record<MissionScope, string> = {
  achievements: 'Achievements',
  daily: 'Daily',
  weekly: 'Weekly',
  monthly: 'Monthly',
};

const RESET_LABEL: Record<MissionScope, string> = {
  achievements: 'Achievements never reset — collect them at your own pace.',
  daily: 'Resets daily at 0:00 UTC',
  weekly: 'Resets every Monday at 0:00 UTC',
  monthly: 'Resets on the 1st at 0:00 UTC',
};

const MissionRow = ({ mission, busy, onClaim }: { mission: MissionView; busy: boolean; onClaim: () => void }) => {
  const percent = Math.round((mission.progress / mission.target) * 100);
  return (
    <li className={`pb-panel pb-mission is-${mission.status}`}>
      {mission.status === 'claimable' && <AlertDot className="absolute -top-2 -right-2" />}
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <p className="pb-mission-label">{mission.label}</p>
          <span className="pb-count shrink-0">
            {mission.progress.toLocaleString()}/{mission.target.toLocaleString()}
          </span>
        </div>
        <div
          className="pb-progress"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={mission.target}
          aria-valuenow={mission.progress}
          aria-label={`${mission.label} progress`}
        >
          <span style={{ width: `${percent}%` }} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <ul className="flex flex-wrap items-center gap-2" aria-label="Rewards">
            {mission.rewards.map((reward) => (
              <li key={reward.item} className="pb-reward">
                <ItemIcon id={reward.item} className="h-4 w-4" label={ITEMS[reward.item].name} />×{reward.amount}
              </li>
            ))}
            {mission.tracking === 'pending' && mission.status === 'inProgress' && <PendingTag />}
          </ul>
          {mission.status === 'claimable' && (
            <PixelButton className="pb-btn-sm" disabled={busy} onClick={onClaim}>
              Claim
            </PixelButton>
          )}
          {mission.status === 'inProgress' && (
            <PixelButton className="pb-btn-sm" variant="muted" disabled>
              Not yet
            </PixelButton>
          )}
          {mission.status === 'claimed' && (
            <span className="pb-ready">
              <UiIcon id="check" className="h-3 w-3" /> Claimed
            </span>
          )}
        </div>
      </div>
    </li>
  );
};

type MissionsScreenProps = { initialScope: MissionScope; onBack: () => void };

export const MissionsScreen = ({ initialScope, onBack }: MissionsScreenProps) => {
  const { snapshot, busy, claimMission, claimAll } = usePlayer();
  const now = useNow();
  const [scope, setScope] = useState<MissionScope>(initialScope);
  const view = snapshot.missions[scope];
  const ready = claimableCount(view);

  const tabs: Tab<MissionScope>[] = MISSION_SCOPES.map((id) => ({
    id,
    label: SCOPE_LABEL[id],
    alert: claimableCount(snapshot.missions[id]) > 0,
  }));

  // Claimable first, then in progress, then claimed.
  const order = { claimable: 0, inProgress: 1, claimed: 2 };
  const missions = [...view.missions].sort((a, b) => order[a.status] - order[b.status]);

  return (
    <ScreenLayout
      header={
        <ScreenHeader
          title="Missions"
          icon="missions"
          action={
            <PixelButton className="pb-btn-sm" disabled={ready === 0 || busy} onClick={() => void claimAll(scope)}>
              Claim All
            </PixelButton>
          }
        />
      }
      footer={<BottomBar onBack={onBack} tabs={tabs} active={scope} onTab={setScope} />}
    >
      <div className="mx-auto flex max-w-xl flex-col gap-3 pt-1">
        <p className="pb-note">
          {RESET_LABEL[scope]}
          {view.resetsAt && ` (${formatTimeLeft(new Date(view.resetsAt), now)} left)`}
        </p>
        {snapshot.isGuest && <p className="pb-note">Log in to Reddit to track missions and claim rewards.</p>}
        <ul className="flex flex-col gap-3">
          {missions.map((mission) => (
            <MissionRow key={mission.id} mission={mission} busy={busy} onClaim={() => void claimMission(mission.id)} />
          ))}
        </ul>
      </div>
    </ScreenLayout>
  );
};
