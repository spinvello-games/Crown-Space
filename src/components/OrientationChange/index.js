import { useEffect, useState } from 'react';
import { isMobileDevice } from '../../constants';
import { manifest } from '../../resources';

const OrientationChange = () => {
  const [isLandscape, setLandscape] = useState(false);

  console.log(isLandscape);
  useEffect(() => {
    if (
      (screen.orientation.type === 'landscape-primary' ||
        screen.orientation.type === 'landscape-secondary') &&
      window.innerHeight < window.innerWidth
    ) {
      setLandscape(true);
    } else {
      setLandscape(false);
    }

    screen.orientation.addEventListener('change', () => {
      if (
        (screen.orientation.type === 'landscape-primary' ||
          screen.orientation.type === 'landscape-secondary') &&
        window.innerHeight < window.innerWidth
      ) {
        setLandscape(true);
      } else {
        setLandscape(false);
      }
    });
  }, []);

  return isLandscape && isMobileDevice ? (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'absolute',
        pointerEvents: 'none',
        zIndex: 9999,
        background: 'black',
        overflow: 'hidden',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
      }}
    >
      <img
        style={{ objectFit: 'contain', maxHeight: '100%', maxWidth: '100%' }}
        src={manifest.assets.landscape}
        alt="landscape image"
      />
    </div>
  ) : null;
};

export default OrientationChange;
