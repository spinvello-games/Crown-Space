import React, { useCallback } from 'react';
import { Container, Graphics, Sprite, Text } from '@pixi/react';
import * as PIXI from 'pixi.js';
import { useSelector } from 'react-redux';
import { isMobileDevice, sceneHeight, sceneWidth } from '../../constants';
import { manifest } from '../../resources';

const PixiProgressBar = ({ x = 0, y = 0 }) => {
  const progress = useSelector(state => state.loadingPercentage || 0);
  const barWidth = isMobileDevice ? 300 : 400;
  const barHeight = isMobileDevice ? 10 : 15;

  const drawBar = useCallback(
    g => {
      g.clear();

      const xOffset = isMobileDevice ? 0 : 365;

      g.lineStyle(2, '#FE1711');
      g.beginFill('#000F45');
      g.drawRoundedRect(xOffset, 0, barWidth, barHeight, 8);
      g.endFill();

      // Filled portion with stroke
      g.beginFill('#FE1711');
      g.drawRoundedRect(xOffset, 0, (progress / 100) * barWidth, barHeight, 8);
      g.endFill();
    },
    [progress]
  );

  return (
    <Container x={isMobileDevice ? 35 : 100} y={sceneHeight / 2}>
      <Sprite
        image={manifest.assets.loaderLogo}
        anchor={0.5}
        scale={0.7}
        x={sceneWidth / 2 - (isMobileDevice ? 30 : 60)}
        y={-60}
      />
      <Graphics draw={drawBar} anchor={0.5} />
      <Sprite
        image={manifest.assets.brand}
        anchor={0.5}
        scale={0.8}
        x={sceneWidth / 2 - (isMobileDevice ? 30 : 60)}
        y={300}
      />
    </Container>
  );
};

export default PixiProgressBar;
