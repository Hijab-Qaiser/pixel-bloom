import type { ReactNode } from 'react';
import { useNavigation, type Screen } from './navigation';
import { PlayerProvider } from './PlayerProvider';
import { FairiesScreen } from '../screens/FairiesScreen';
import { GameScreen } from '../screens/GameScreen';
import { ItemsScreen } from '../screens/ItemsScreen';
import { MainMenu } from '../screens/MainMenu';
import { MissionsScreen } from '../screens/MissionsScreen';
import { ModesScreen } from '../screens/ModesScreen';
import { ThemesScreen } from '../screens/ThemesScreen';

const screenKey = (screen: Screen, depth: number) =>
  `${depth}-${screen.name}-${screen.name === 'play' ? screen.mode : ''}`;

const Screens = () => {
  const { screen, depth, push, back, home } = useNavigation();

  let content: ReactNode;
  switch (screen.name) {
    case 'menu':
      content = <MainMenu onNavigate={push} />;
      break;
    case 'modes':
      content = <ModesScreen onBack={back} onPlay={(mode) => push({ name: 'play', mode })} />;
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
    case 'play':
      content = <GameScreen mode={screen.mode} onBack={back} onHome={home} />;
      break;
  }

  return (
    <div key={screenKey(screen, depth)} className="pb-screen h-full">
      {content}
    </div>
  );
};

export const App = () => (
  <PlayerProvider>
    <div className="pb-app">
      <div className="pb-column">
        <Screens />
      </div>
    </div>
  </PlayerProvider>
);
