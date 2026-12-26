import { TextMetrics, TextStyle } from 'pixi.js';
import { isMobileDevice, sceneWidth } from '../../constants';
import { colors } from '../BetBar/theme';

export const contentWidth = isMobileDevice ? sceneWidth - 24 : 960;
export const contentX = (sceneWidth - contentWidth) / 2;
export const gap = isMobileDevice ? 10 : 16;
export const pad = isMobileDevice ? 14 : 24;

const text = (fontSize, fill, extra) =>
  new TextStyle({
    fontFamily: 'BarlowCondensedMedium',
    fontSize,
    fill,
    ...extra,
  });

export const titleStyle = text(isMobileDevice ? 18 : 22, colors.accent, {
  letterSpacing: 2,
});
export const nameStyle = text(isMobileDevice ? 16 : 19, colors.text, {
  letterSpacing: 1,
});
export const mutedStyle = text(isMobileDevice ? 13 : 16, colors.muted);
export const valueStyle = text(isMobileDevice ? 13 : 17, colors.accent);

export const bodyStyle = (width, align = 'left') =>
  text(isMobileDevice ? 13 : 16, '#dcd8f5', {
    wordWrap: true,
    wordWrapWidth: width,
    lineHeight: isMobileDevice ? 17 : 21,
    align,
  });

export const textHeight = (value, style) =>
  TextMetrics.measureText(value, style).height;

export const drawCard = (width, height, highlight) => g => {
  g.clear();
  g.lineStyle(1.5, highlight ? colors.accent : 0xffffff, highlight ? 0.6 : 0.14);
  g.beginFill(colors.panel, 0.55);
  g.drawRoundedRect(0, 0, width, height, isMobileDevice ? 14 : 18);
  g.endFill();
};
