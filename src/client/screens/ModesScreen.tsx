import { MODE_SCENES } from '../art/icons';
import { STAGE_COUNT, type GameMode } from '../../shared/game';
import { formatTimeLeft } from '../../shared/time';
import { useNow } from '../app/hooks';
import { usePlayer } from '../app/playerContext';
import { BottomBar, ScreenHeader, ScreenLayout } from '../components/ScreenLayout';
import { HeartsMeter } from '../components/Hearts';
import { PixelIcon } from '../components/ui';

type ModeCard = {
  mode: GameMode;
  title: string;
  blurb: string;
  progress: string;
  tint: string;
};

export const ModesScreen = ({ onPlay, onBack }: { onPlay: (mode: GameMode) => void; onBack: () => void }) => {
  const { snapshot } = usePlayer();
  const now = useNow();
  const { profile, daily } = snapshot;
  const playedToday = profile.records.dailyBest?.dateKey === daily.dateKey;

  const cards: ModeCard[] = [
    {
      mode: 'daily',
      title: 'Daily',
      blurb: 'A new shared puzzle every day',
      progress: playedToday
        ? `#${daily.puzzleNumber} · Best ${profile.records.dailyBest?.score.toLocaleString() ?? 0}`
        : `#${daily.puzzleNumber} · ${formatTimeLeft(new Date(daily.resetsAt), now)} left`,
      tint: 'pb-mode-daily',
    },
    {
      mode: 'stages',
      title: 'Stages',
      blurb: 'Take on goal-based puzzles',
      progress: `Cleared ${profile.records.stagesCleared} / ${STAGE_COUNT}`,
      tint: 'pb-mode-stages',
    },
    {
      mode: 'endless',
      title: 'Endless',
      blurb: 'Chase your personal best!',
      progress: `Best ${profile.records.endlessBest.toLocaleString()}`,
      tint: 'pb-mode-endless',
    },
  ];

  return (
    <ScreenLayout header={<ScreenHeader title="Choose a Mode" icon="play" />} footer={<BottomBar onBack={onBack} />}>
      <div className="mx-auto flex max-w-xl flex-col gap-4 pt-2">
        {cards.map((card) => (
          <button key={card.mode} type="button" className={`pb-panel pb-mode ${card.tint}`} onClick={() => onPlay(card.mode)}>
            <PixelIcon sprite={MODE_SCENES[card.mode]} className="pb-mode-scene" />
            <span className="pb-mode-copy">
              <span className="pb-mode-title">{card.title}</span>
              <span className="pb-mode-blurb">{card.blurb}</span>
              {card.mode === 'stages' ? <HeartsMeter /> : <span className="pb-mode-free">No hearts needed</span>}
            </span>
            <span className="pb-count pb-mode-progress">{card.progress}</span>
          </button>
        ))}
      </div>
    </ScreenLayout>
  );
};
