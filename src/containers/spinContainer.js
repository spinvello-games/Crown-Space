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
    if (isMobileDevice) g.drawRect(2, 131, 371, 218);
    else g.drawRect(0, 2, 451, 264);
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
        x={0}
        y={0}
        name="spinContainer"
      ></Container>
      <Container
        scale={scaleSize}
        ref={winContRef}
        x={0}
        y={0}
        name="winContainer"
      ></Container>
      <Container
        scale={scaleSize}
        ref={ropeContRef}
        x={0}
        y={0}
        name="ropeContainer"
      ></Container>
      <Graphics
        scale={scaleSize}
        x={isMobileDevice ? 0 : 190}
        y={isMobileDevice ? 0 : 75}
        ref={maskContRef}
        name="maskContainer"
        draw={draw}
      ></Graphics>
      <Graphics
        scale={scaleSize}
        x={isMobileDevice ? 0 : 190}
        y={isMobileDevice ? 0 : 75}
        ref={maskWinContRef}
        name="maskWinContainer"
        draw={draw}
      ></Graphics>
    </>
  );
};

export default SpinContainer;
