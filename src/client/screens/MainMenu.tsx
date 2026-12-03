import type { UiIconId } from '../art/icons';
import { FAIRIES, FAIRY_IDS, ITEM_IDS, STAGE_COUNT, THEMES } from '../../shared/game';
import { claimableCount } from '../../shared/player';
import { formatTimeLeft } from '../../shared/time';
import { useNow } from '../app/hooks';
import type { Screen } from '../app/navigation';
import { usePlayer } from '../app/playerContext';
import { FairyAvatar } from '../components/FairyAvatar';
import { ButterflyStrip } from '../components/ScreenLayout';
import { AlertDot, PixelButton, ShardChip, UiIcon } from '../components/ui';
import { HEART_ROWS, GIRL_PALETTE } from '../welcome/palette';
import { PixelSprite } from '../welcome/pixelArt';

type MenuTile = {
  icon: UiIconId;
  label: string;
  detail: string;
  screen: Screen;
  alert?: boolean;
};

const Heart = () => <PixelSprite rows={HEART_ROWS} palette={GIRL_PALETTE} className="pb-pixel w-3" />;

export const MainMenu = ({ onNavigate }: { onNavigate: (screen: Screen) => void }) => {
  const { snapshot, loading, offline } = usePlayer();
  const now = useNow();
  const { profile, daily, missions } = snapshot;
  const fairy = FAIRIES[profile.equippedFairy];
  const readyToClaim =
    claimableCount(missions.achievements) +
    claimableCount(missions.daily) +
    claimableCount(missions.weekly) +
    claimableCount(missions.monthly);
  const itemCount = ITEM_IDS.filter((id) => id !== 'fairyShard').reduce(
    (sum, id) => sum + profile.inventory[id],
    0
  );
  const playedToday = profile.records.dailyBest?.dateKey === daily.dateKey;
  const missionScope = claimableCount(missions.daily) > 0 || readyToClaim === 0 ? 'daily' : 'achievements';

  const tiles: MenuTile[] = [
    { icon: 'stages', label: 'Stages', detail: `${profile.records.stagesCleared}/${STAGE_COUNT}`, screen: { name: 'play', mode: 'stages' } },
    { icon: 'endless', label: 'Endless', detail: `Best ${profile.records.endlessBest.toLocaleString()}`, screen: { name: 'play', mode: 'endless' } },
    { icon: 'themes', label: 'Themes', detail: THEMES[profile.themeId].name, screen: { name: 'themes' } },
    { icon: 'items', label: 'Items', detail: `${itemCount} owned`, screen: { name: 'items' } },
    { icon: 'fairies', label: 'Fairies', detail: `${profile.unlockedFairies.length}/${FAIRY_IDS.length}`, screen: { name: 'fairies' } },
    {
      icon: 'missions',
      label: 'Missions',
      detail: readyToClaim > 0 ? `${readyToClaim} to claim` : 'In progress',
      screen: { name: 'missions', scope: missionScope },
      alert: readyToClaim > 0,
    },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col">
      <ButterflyStrip />
      <div className="pb-scroll min-h-0 flex-1 overflow-y-auto px-4 pt-3 pb-4">
        <div className="mx-auto flex max-w-xl flex-col gap-4">
          <header className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Heart />
              <span className="pb-logo">Pixel Bloom</span>
              <Heart />
            </div>
            <ShardChip amount={profile.inventory.fairyShard} />
          </header>

          {/* Hero: equipped fairy + progress */}
          <section className="pb-panel pb-hero" aria-label="Your garden">
            <button
              type="button"
              className="pb-pedestal"
              onClick={() => onNavigate({ name: 'fairies' })}
              aria-label={`${fairy.name} is equipped. Open fairies`}
            >
              <FairyAvatar id={profile.equippedFairy} bob className="pb-hero-fairy" />
            </button>
            <div className="flex min-w-0 flex-col gap-2">
              <div>
                <p className="pb-kicker">
                  {loading ? 'Opening the garden…' : snapshot.username ? `Hello, u/${snapshot.username}` : 'Hello, guest'}
                </p>
                <p className="pb-subtitle">
                  with {fairy.name} <span className="text-bloom-lavender">· {fairy.title}</span>
                </p>
              </div>
              <dl className="pb-stats">
                <div>
                  <dt>Fairies</dt>
                  <dd>
                    {profile.unlockedFairies.length}/{FAIRY_IDS.length}
                  </dd>
                </div>
                <div>
                  <dt>Stages</dt>
                  <dd>
                    {profile.records.stagesCleared}/{STAGE_COUNT}
                  </dd>
                </div>
                <div>
                  <dt>Endless</dt>
                  <dd>{profile.records.endlessBest.toLocaleString()}</dd>
                </div>
              </dl>
              <PixelButton className="self-start" onClick={() => onNavigate({ name: 'modes' })}>
                <UiIcon id="play" className="h-3 w-3" /> Play
              </PixelButton>
            </div>
          </section>

          {/* Daily challenge banner */}
          <button type="button" className="pb-panel pb-daily" onClick={() => onNavigate({ name: 'play', mode: 'daily' })}>
            <UiIcon id="daily" className="h-9 w-9 shrink-0" />
            <span className="flex min-w-0 flex-1 flex-col items-start text-left">
              <span className="pb-card-title">Daily Challenge</span>
              <span className="pb-card-sub">
                Bloom #{daily.puzzleNumber} · new puzzle in {formatTimeLeft(new Date(daily.resetsAt), now)}
              </span>
            </span>
            <span className="pb-count shrink-0">
              {playedToday ? `Best ${profile.records.dailyBest?.score.toLocaleString() ?? 0}` : 'New!'}
            </span>
          </button>

          <nav className="grid grid-cols-3 gap-3" aria-label="Main menu">
            {tiles.map((tile) => (
              <button key={tile.label} type="button" className="pb-panel pb-tile" onClick={() => onNavigate(tile.screen)}>
                {tile.alert && <AlertDot className="absolute -top-2 -right-2" />}
                <UiIcon id={tile.icon} className="h-9 w-9" />
                <span className="pb-tile-label">{tile.label}</span>
                <span className="pb-tile-detail">{tile.detail}</span>
              </button>
            ))}
          </nav>

          {(snapshot.isGuest || offline) && !loading && (
            <p className="pb-note text-center">
              {offline
                ? "Couldn't reach the garden — showing a fresh preview. Progress isn't saved."
                : 'Playing as a guest. Log in to Reddit to save your garden.'}
            </p>
          )}
        </div>
      </div>
      <ButterflyStrip />
    </div>
  );
};
