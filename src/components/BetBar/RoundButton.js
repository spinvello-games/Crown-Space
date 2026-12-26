import { Container, Sprite } from '@pixi/react';
import { Circle } from 'pixi.js';
import { useRef } from 'react';
import { buttonClickScaleTween } from '../../helpers';
import { discTexture, iconTexture } from './textures';
import { colors } from './theme';

const iconColor = {
  ghost: colors.text,
  ring: colors.accent,
  spin: colors.onAccent,
};

const RoundButton = ({
  x,
  y,
  size,
  icon,
  kind = 'ghost',
  disabled = false,
  alpha,
  onPress,
  children,
}) => {
  const ref = useRef(null);

  return (
    <Container
      x={x}
      y={y}
      alpha={alpha ?? (disabled ? 0.4 : 1)}
      eventMode={disabled ? 'none' : 'static'}
      cursor="pointer"
      hitArea={new Circle(0, 0, size / 2)}
      pointerdown={() => {
        buttonClickScaleTween(ref.current);
        onPress();
      }}
    >
      <Container ref={ref}>
        <Sprite texture={discTexture(kind, size)} anchor={0.5} scale={0.5} />
        <Sprite
          texture={iconTexture(icon, Math.round(size * 0.48), iconColor[kind])}
          anchor={0.5}
          scale={0.5}
        />
        {children}
      </Container>
    </Container>
  );
};

export default RoundButton;
