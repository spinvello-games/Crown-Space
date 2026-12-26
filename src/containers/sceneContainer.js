import { Container } from '@pixi/react';
import Board from '../components/Board';
import BetPart from '../components/BetPart';
import Footer from '../components/Footer';
import Logo from '../components/Logo';
import Background from '../components/Background';
import BalanceBox from '../components/BalanceBox';
import LastWinSection from '../components/LastWinSection';
import SpinContainer from './spinContainer';
import PopupsWrapper from '../wrappers/PopupsWrapper';
import RuleWrapper from '../wrappers/RuleWrapper';
import { isMobileDevice } from '../constants';

// 89% around the horizontal centre, top edge kept at y 74
const boardArea = isMobileDevice
  ? {}
  : { scale: 0.89, x: 640 * 0.11, y: 74 - 72 * 0.89 };

const SceneContainer = () => {
  return (
    <Container name="scene-container">
      <Background />
      <Logo />
      {/* on the web the board is smaller to leave room for the bars under it */}
      <Container name="board-area" {...boardArea}>
        <Board />
        <SpinContainer />
      </Container>
      <BetPart />
      <BalanceBox />
      <LastWinSection />
      <RuleWrapper />
      <Footer />
      <PopupsWrapper />
    </Container>
  );
};

export default SceneContainer;
