import { useEffect, useState } from 'react';
import { FAIRIES, FAIRY_IDS, type FairyId } from '../../shared/game';
import { playSfx } from '../audio/sfx';
import { usePlayer } from '../app/playerContext';
import { FairyAvatar } from '../components/FairyAvatar';
import { BottomBar, ScreenHeader, ScreenLayout } from '../components/ScreenLayout';
import { ItemIcon, PixelButton, ShardChip, UiIcon } from '../components/ui';

const CELEBRATE_MS = 1800;

type FairyStatus = 'equipped' | 'friend' | 'locked';

const STATUS_LABEL: Record<FairyStatus, string> = {
  equipped: 'Equipped',
  friend: 'Friend',
  locked: 'Locked',
};

const StatusPill = ({ status }: { status: FairyStatus }) => (
  <span className={`pb-status pb-status-${status}`}>
    <UiIcon id={status === 'locked' ? 'lock' : status === 'equipped' ? 'heart' : 'check'} className="h-3 w-3" />
    {STATUS_LABEL[status]}
  </span>
);

export const FairiesScreen = ({ onBack }: { onBack: () => void }) => {
  const { snapshot, busy, equipFairy, unlockFairy } = usePlayer();
  const { profile } = snapshot;
  const [focused, setFocused] = useState<FairyId>(profile.equippedFairy);
  const [celebrating, setCelebrating] = useState<FairyId | null>(null);

  useEffect(() => {
    if (!celebrating) return;
    const timer = window.setTimeout(() => setCelebrating(null), CELEBRATE_MS);
    return () => window.clearTimeout(timer);
  }, [celebrating]);

  const statusOf = (id: FairyId): FairyStatus =>
    profile.equippedFairy === id ? 'equipped' : profile.unlockedFairies.includes(id) ? 'friend' : 'locked';

  const fairy = FAIRIES[focused];
  const status = statusOf(focused);
  const unlocked = status !== 'locked';
  const shards = profile.inventory.fairyShard;
  const shortBy = Math.max(0, fairy.cost - shards);
  const progress = fairy.cost > 0 ? Math.min(100, Math.round((shards / fairy.cost) * 100)) : 100;

  const befriend = async () => {
    if (await unlockFairy(focused)) {
      playSfx('unlock');
      setCelebrating(focused);
    }
  };
  const equip = async () => {
    if (await equipFairy(focused)) setCelebrating(focused);
  };

  return (
    <ScreenLayout
      header={<ScreenHeader title="Fairies" icon="fairies" action={<ShardChip amount={shards} />} />}
      footer={<BottomBar onBack={onBack} tabs={[{ id: 'collection', label: 'Collection' }]} active="collection" />}
    >
      <div className="mx-auto flex max-w-xl flex-col gap-4 pt-2">
        <section className={`pb-panel pb-feature ${unlocked ? '' : 'is-locked'}`} aria-live="polite">
          <div className={`pb-feature-stage ${unlocked ? '' : 'is-locked'}`}>
            <FairyAvatar
              key={focused}
              id={focused}
              locked={!unlocked}
              happy={celebrating === focused}
              bob
              className="pb-feature-fairy pb-pop-in"
            />
            {!unlocked && (
              <span className="pb-lock-badge" aria-hidden>
                <UiIcon id="lock" className="h-6 w-6" />
              </span>
            )}
          </div>
          <div className="flex min-w-0 flex-col gap-2">
            <div className="flex flex-col items-start gap-1">
              <StatusPill status={status} />
              <h2 className={`pb-fairy-name ${unlocked ? '' : 'is-locked'}`}>{fairy.name}</h2>
              <p className="pb-kicker">
                {fairy.kind} · {fairy.title}
              </p>
            </div>
            <p className="pb-card-sub">{fairy.bio}</p>
            <p className="flex flex-wrap items-center gap-2">
              <span className="pb-count">Perk: {fairy.perk}</span>
              {unlocked && <span className="pb-ready">Active while equipped</span>}
            </p>

            {!unlocked && (
              <div className="pb-unlock" aria-label={`${Math.min(shards, fairy.cost)} of ${fairy.cost} Fairy Shards`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1">
                    <ItemIcon id="fairyShard" className="h-4 w-4" />
                    {Math.min(shards, fairy.cost)} / {fairy.cost} shards
                  </span>
                  {shortBy > 0 && <span className="pb-unlock-need">{shortBy} to go</span>}
                </div>
                <div className="pb-progress pb-progress-lav">
                  <span style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}

            <div className="mt-1 flex flex-wrap items-center gap-2">
              {unlocked ? (
                <PixelButton
                  variant={status === 'equipped' ? 'muted' : 'pink'}
                  disabled={status === 'equipped' || busy}
                  onClick={() => void equip()}
                >
                  {status === 'equipped' ? (
                    <>
                      <UiIcon id="check" className="h-3 w-3" /> Equipped
                    </>
                  ) : (
                    'Equip'
                  )}
                </PixelButton>
              ) : (
                <PixelButton variant="lavender" disabled={shortBy > 0 || busy} onClick={() => void befriend()}>
                  Befriend <ItemIcon id="fairyShard" className="h-4 w-4" /> {fairy.cost}
                </PixelButton>
              )}
            </div>
            {!unlocked && shortBy > 0 && (
              <p className="pb-note">Earn Fairy Shards by completing missions.</p>
            )}
          </div>
        </section>

        <div className="pb-roster-grid" role="listbox" aria-label="Fairy collection">
          {FAIRY_IDS.map((id) => {
            const rosterStatus = statusOf(id);
            const isLocked = rosterStatus === 'locked';
            return (
              <button
                key={id}
                type="button"
                role="option"
                aria-selected={id === focused}
                aria-label={`${FAIRIES[id].name}, ${STATUS_LABEL[rosterStatus]}`}
                className={`pb-panel pb-roster ${isLocked ? 'is-locked' : ''} ${id === focused ? 'is-selected' : ''}`}
                onClick={() => setFocused(id)}
              >
                {rosterStatus === 'equipped' && <span className="pb-roster-tag">Equipped</span>}
                <span className="pb-roster-portrait">
                  <FairyAvatar id={id} locked={isLocked} className="pb-roster-fairy" />
                  {isLocked && (
                    <span className="pb-roster-lock" aria-hidden>
                      <UiIcon id="lock" className="h-3 w-3" />
                    </span>
                  )}
                </span>
                <span className="pb-roster-name">{FAIRIES[id].name}</span>
                {isLocked ? (
                  <span className="pb-roster-cost">
                    <ItemIcon id="fairyShard" className="h-4 w-4" />
                    {FAIRIES[id].cost}
                  </span>
                ) : (
                  <span className="pb-roster-friend">
                    <UiIcon id="check" className="h-3 w-3" />
                    Friend
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </ScreenLayout>
  );
};
