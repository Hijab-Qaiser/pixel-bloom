import type { ReactNode } from 'react';
import { useReducedMotion } from './hooks';
import { useNavigation, type Screen } from './navigation';
import { PlayerProvider } from './PlayerProvider';
import { FairiesScreen } from '../screens/FairiesScreen';
import { GameScreen } from '../screens/GameScreen';
import { ItemsScreen } from '../screens/ItemsScreen';
import { MainMenu } from '../screens/MainMenu';
import { MissionsScreen } from '../screens/MissionsScreen';
import { ModesScreen } from '../screens/ModesScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { ThemesScreen } from '../screens/ThemesScreen';

const screenKey = (screen: Screen, depth: number) =>
  `${depth}-${screen.name}-${screen.name === 'play' ? `${screen.mode}-${screen.resume ? 'resume' : 'new'}` : ''}`;

const Screens = () => {
  const { screen, depth, push, back, home } = useNavigation();

  let content: ReactNode;
  switch (screen.name) {
    case 'menu':
      content = <MainMenu onNavigate={push} />;
      break;
    case 'modes':
      content = <ModesScreen onBack={back} onPlay={(mode) => push({ name: 'play', mode, resume: false })} />;
      break;
    case 'themes':
      content = <ThemesScreen onBack={back} />;
      break;
    case 'items':
      content = <ItemsScreen onBack={back} onMissions={() => push({ name: 'missions', scope: 'daily' })} />;
      break;
    case 'fairies':
      content = <FairiesScreen onBack={back} />;
      break;
    case 'missions':
      content = <MissionsScreen initialScope={screen.scope} onBack={back} />;
      break;
    case 'settings':
      content = <SettingsScreen onBack={back} />;
      break;
    case 'play':
      content = <GameScreen mode={screen.mode} resume={screen.resume} onBack={back} onHome={home} />;
      break;
  }

  return (
    <div key={screenKey(screen, depth)} className="pb-screen h-full">
      {content}
    </div>
  );
};

const Shell = () => {
  const reduced = useReducedMotion();
  return (
    // Audio is temporarily disabled: no gesture listeners unlock or play sound here.
    <div className={`pb-app ${reduced ? 'pb-calm' : ''}`}>
      <div className="pb-column">
        <Screens />
      </div>
    </div>
  );
};

export const App = () => (
  <PlayerProvider>
    <Shell />
  </PlayerProvider>
);
