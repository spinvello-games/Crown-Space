import { Container, Graphics } from '@pixi/react';
import { useCallback, useEffect, useRef } from 'react';
// import { initStandardSpinManager } from '../services/spinManager';
import { isMobileDevice } from '../constants';
import { StandardSpinManager } from '../services/spinManagerClass';
import SharedDataService from '../services/sharedDataService';

const scaleSize = isMobileDevice ? 1 : 2;

const SpinContainer = () => {
  const spinContRef = useRef();
  const winContRef = useRef();
  const maskContRef = useRef();
  const ropeContRef = useRef();
  const maskWinContRef = useRef();
  const draw = useCallback(g => {
    g.clear();
    g.beginFill(0xde3249);
    g.drawRect(0, 0, 355, isMobileDevice ? 200 : 195);
    g.endFill();
  }, []);

  useEffect(() => {
    const spinManager = new StandardSpinManager();
    spinManager.initReels(spinContRef.current, winContRef.current);
    spinManager.startManager();
    spinContRef.current.mask = maskContRef.current;
    ropeContRef.current.mask = maskContRef.current;
    winContRef.current.mask = maskWinContRef.current;
    SharedDataService.set('ropeContainer', ropeContRef.current);
  }, []);

  return (
    <>
      <Container
        scale={scaleSize}
        ref={spinContRef}
        x={isMobileDevice ? 0 : 285}
        y={isMobileDevice ? 0 : -185}
        name="spinContainer"
      ></Container>
      <Container
        scale={scaleSize}
        ref={winContRef}
        x={isMobileDevice ? 0 : 285}
        y={isMobileDevice ? 0 : -185}
        name="winContainer"
      ></Container>
      <Container
        scale={scaleSize}
        ref={ropeContRef}
        x={isMobileDevice ? 0 : 285}
        y={isMobileDevice ? 0 : -185}
        name="ropeContainer"
      ></Container>
      <Graphics
        scale={scaleSize}
        x={isMobileDevice ? 10 : 305}
        y={isMobileDevice ? 135 : 85}
        ref={maskContRef}
        name="maskContainer"
        draw={draw}
      ></Graphics>
      <Graphics
        scale={scaleSize}
        x={isMobileDevice ? 10 : 305}
        y={isMobileDevice ? 135 : 85}
        ref={maskWinContRef}
        name="maskWinContainer"
        draw={draw}
      ></Graphics>
    </>
  );
};

export default SpinContainer;
