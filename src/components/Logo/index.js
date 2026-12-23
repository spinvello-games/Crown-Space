import { Container, Sprite, Text } from '@pixi/react';
import { manifest } from '../../resources';
import { isMobileDevice } from '../../constants';

const Logo = () => {
  return (
    <Container name="logo" x={isMobileDevice ? 195 : 150} y={isMobileDevice ? -10 : 0}>
      <Sprite scale={isMobileDevice ? 0.3 : 0.4} anchor={{ x: 0.5 }} image={manifest.assets.logo} />
    </Container>
  );
};

export default Logo;
