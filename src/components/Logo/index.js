import { Container } from '@pixi/react';
import { useEffect, useRef } from 'react';
import { Spine } from '../../services/elementTypes/spine';
import { getAssetsFromPixiCache } from '../../services/loadAssets';
import { isMobileDevice } from '../../constants';

// web: one line above the board, mobile: two lines as in the design
const layout = isMobileDevice
  ? { x: 188, y: 64, scale: 0.437, spine: 'logoStacked' }
  : { x: 648, y: 42, scale: 0.5, spine: 'logo' };

const Logo = () => {
  const contRef = useRef(null);

  useEffect(() => {
    const spine = new Spine(getAssetsFromPixiCache(layout.spine).spineData);
    spine.play('idle', true);
    contRef.current.addChild(spine);

    return () => spine.destroy();
  }, []);

  return (
    <Container
      name="logo"
      ref={contRef}
      x={layout.x}
      y={layout.y}
      scale={layout.scale}
    />
  );
};

export default Logo;
