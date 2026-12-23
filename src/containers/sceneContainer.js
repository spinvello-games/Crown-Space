import { Container, Sprite } from '@pixi/react';
import Board from '../components/Board';
import BetPart from '../components/BetPart';
import Footer from '../components/Footer';
import Logo from '../components/Logo';
import Background from '../components/Background';
import BalanceBox from '../components/BalanceBox';
import LastWinSection from '../components/LastWinSection';
import { manifest } from '../resources';
import SpinContainer from './spinContainer';
import PopupsWrapper from '../wrappers/PopupsWrapper';
import RuleWrapper from '../wrappers/RuleWrapper';
import { isMobileDevice } from '../constants';

const SceneContainer = () => {
  return (
    <Container name="scene-container">
      <Background />
      {isMobileDevice && (
        <Sprite
          name="shine"
          image={manifest.assets.shines}
          scale={0.3}
          y={-28}
          x={18}
        />
      )}
      <Logo />
      <Board />
      <SpinContainer />
      <LastWinSection />
      <BalanceBox />
      <BetPart />
      <RuleWrapper />
      <Footer />
      <PopupsWrapper />
    </Container>
  );
};

export default SceneContainer;
