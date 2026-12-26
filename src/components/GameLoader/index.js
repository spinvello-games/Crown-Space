import React, { useCallback } from 'react';
import { Container, Graphics } from '@pixi/react';
import { useSelector } from 'react-redux';
import { isMobileDevice, sceneHeight, sceneWidth } from '../../constants';
import SpinVelloLogo from './SpinVelloLogo';
import { loaderColors } from './theme';

const PixiProgressBar = () => {
  const progress = useSelector(state => state.loadingPercentage || 0);
  const barWidth = isMobileDevice ? 260 : 400;
  const barHeight = isMobileDevice ? 8 : 10;

  const drawGlow = useCallback(g => {
    g.clear();

    // stacked transparent circles give a soft glow behind the logo
    for (let i = 12; i > 0; i--) {
      g.beginFill(loaderColors.glow, 0.025);
      g.drawCircle(0, 0, i * (isMobileDevice ? 22 : 34));
      g.endFill();
    }
  }, []);

  const drawBar = useCallback(
    g => {
      g.clear();

      const left = -barWidth / 2;
      const radius = barHeight / 2;

      g.beginFill(loaderColors.track);
      g.drawRoundedRect(left, 0, barWidth, barHeight, radius);
      g.endFill();

      const filled = (Math.min(progress, 100) / 100) * barWidth;

      if (filled > 0) {
        g.beginFill(loaderColors.accent);
        g.drawRoundedRect(left, 0, filled, barHeight, radius);
        g.endFill();
      }

      g.lineStyle(1, loaderColors.accentAlt);
      g.drawRoundedRect(left, 0, barWidth, barHeight, radius);
    },
    [progress, barWidth, barHeight]
  );

  return (
    <Container x={sceneWidth / 2} y={sceneHeight / 2}>
      <Graphics draw={drawGlow} />
      <SpinVelloLogo x={0} y={-20} fontSize={isMobileDevice ? 52 : 80} />
      <Graphics draw={drawBar} y={70} />
    </Container>
  );
};

export default PixiProgressBar;
