import { useState } from 'react';
import { ITEM_IDS, ITEMS, type ItemId } from '../../shared/game';
import { useNow } from '../app/hooks';
import { usePlayer } from '../app/playerContext';
import { BottomBar, ScreenHeader, ScreenLayout } from '../components/ScreenLayout';
import { MAX_HEARTS, settleStamina } from '../../shared/stamina';
import { HeartsMeter } from '../components/Hearts';
import { CountBadge, ItemIcon, PixelButton, UiIcon } from '../components/ui';

/** Stamina refills restore stage hearts. */
const STAMINA_ITEMS: readonly ItemId[] = ['staminaOne', 'staminaFive'];

type ItemsScreenProps = { onBack: () => void; onMissions: () => void };

export const ItemsScreen = ({ onBack, onMissions }: ItemsScreenProps) => {
  const { snapshot, busy, restoreHearts, clockOffset } = usePlayer();
  const { inventory } = snapshot.profile;
  const [selected, setSelected] = useState<ItemId>('swap');
  const item = ITEMS[selected];
  const owned = inventory[selected];
  const usableNow = selected === 'fairyShard';
  const isStamina = STAMINA_ITEMS.includes(selected);
  const now = useNow(1000);
  const heartsFull = settleStamina(snapshot.profile.stamina, now.getTime() + clockOffset).hearts >= MAX_HEARTS;

  return (
    <ScreenLayout
      header={<ScreenHeader title="Items" icon="items" />}
      footer={
        <BottomBar
          onBack={onBack}
          tabs={[
            { id: 'owned', label: 'Owned' },
            { id: 'materials', label: 'Materials', note: 'Coming soon', disabled: true },
          ]}
          active="owned"
        />
      }
    >
      <div className="mx-auto flex max-w-xl flex-col gap-4 pt-2">
        <button type="button" className="pb-banner" onClick={onMissions}>
          <UiIcon id="gift" className="h-6 w-6 shrink-0" />
          <span>Earn free items by completing Missions</span>
        </button>

        <div className="grid grid-cols-3 gap-3" role="listbox" aria-label="Your items">
          {ITEM_IDS.map((id) => (
            <button
              key={id}
              type="button"
              role="option"
              aria-selected={id === selected}
              className={`pb-panel pb-item ${id === selected ? 'is-selected' : ''} ${inventory[id] === 0 ? 'is-empty' : ''}`}
              onClick={() => setSelected(id)}
            >
              <CountBadge className="absolute top-1.5 right-1.5">×{inventory[id]}</CountBadge>
              <ItemIcon id={id} className="pb-item-icon" />
              <span className="pb-item-name">{ITEMS[id].name}</span>
            </button>
          ))}
        </div>

        <section className="pb-panel pb-detail" aria-live="polite">
          <ItemIcon id={selected} className="h-12 w-12 shrink-0" />
          <div className="flex min-w-0 flex-col gap-1">
            <p className="pb-card-title">
              {item.name} <span className="text-bloom-lavender">×{owned}</span>
            </p>
            <p className="pb-card-sub">{item.description}</p>
            <p className="flex flex-wrap items-center gap-2">
              <span className="pb-count">Use: {item.usage}</span>
              {usableNow ? (
                <span className="pb-ready">Spend on Fairies</span>
              ) : owned > 0 && isStamina ? (
                <span className="pb-ready">{heartsFull ? 'Hearts are full' : 'Ready to restore hearts'}</span>
              ) : owned > 0 ? (
                <span className="pb-ready">Ready to use in puzzles</span>
              ) : (
                <span className="pb-note">Earn it from Missions</span>
              )}
            </p>
            {isStamina && !snapshot.isGuest && (
              <div className="flex flex-wrap items-center gap-2">
                <HeartsMeter />
                {owned > 0 && (
                  <PixelButton variant="lavender" disabled={busy || heartsFull} onClick={() => void restoreHearts(selected)}>
                    <UiIcon id="heart" className="h-3 w-3" /> Use now
                  </PixelButton>
                )}
              </div>
            )}
          </div>
        </section>
      </div>
    </ScreenLayout>
  );
};
