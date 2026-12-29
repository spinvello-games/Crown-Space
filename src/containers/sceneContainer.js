import { Container } from '@pixi/react';
import Board from '../components/Board';
import BetPart from '../components/BetPart';
import Footer from '../components/Footer';
import Logo from '../components/Logo';
import Background from '../components/Background';
import Alien from '../components/Alien';
import BalanceBox from '../components/BalanceBox';
import LastWinSection from '../components/LastWinSection';
import ForceStopArea from '../components/ForceStopArea';
import SpinContainer from './spinContainer';
import PopupsWrapper from '../wrappers/PopupsWrapper';
import RuleWrapper from '../wrappers/RuleWrapper';
import { isMobileDevice } from '../constants';

// 83% around the horizontal centre, top edge kept at y 74
const boardArea = isMobileDevice
  ? {}
  : { scale: 0.83, x: 640 * 0.17, y: 74 - 72 * 0.83 };

const SceneContainer = () => {
  return (
    <Container name="scene-container">
      <Background />
      {/* drawn here so it flies behind the logo and the reels */}
      <Alien />
      <Logo />
      {/* on the web the board is smaller to leave room for the bars under it */}
      <Container name="board-area" {...boardArea}>
        <Board />
        <SpinContainer />
      </Container>
      {/* above the board, under every button and popup */}
      <ForceStopArea />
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
