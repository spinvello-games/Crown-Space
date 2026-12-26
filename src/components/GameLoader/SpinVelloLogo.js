import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Container, Graphics, Text, useTick } from '@pixi/react';
import * as PIXI from 'pixi.js';
import { loaderColors } from './theme';

const NAME = 'SpinVello';
const FONT = 'Rubik-Bold';

const createStyle = (fontSize, colors) =>
  new PIXI.TextStyle({
    fontFamily: FONT,
    fontSize,
    fontWeight: '700',
    fill: colors,
    dropShadow: true,
    dropShadowColor: loaderColors.accentAlt,
    dropShadowBlur: 14,
    dropShadowDistance: 0,
    padding: 16,
  });

// Overshoots slightly before settling, so each letter "pops" into place
const easeOutBack = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;

const Letters = ({ fontSize }) => {
  const refs = useRef([]);
  const time = useRef(0);

  const letters = useMemo(() => {
    const spin = createStyle(fontSize, ['#FFFFFF', loaderColors.accent]);
    const vello = createStyle(fontSize, [
      loaderColors.accent,
      loaderColors.accentAlt,
    ]);
    const widthOf = text => PIXI.TextMetrics.measureText(text, spin).width;
    const totalWidth = widthOf(NAME);

    return NAME.split('').map((char, i) => ({
      char,
      style: i < 4 ? spin : vello,
      x: widthOf(NAME.slice(0, i)) + widthOf(char) / 2 - totalWidth / 2,
    }));
  }, [fontSize]);

  useTick(delta => {
    time.current += delta / 60;

    refs.current.forEach((letter, i) => {
      if (!letter) return;

      const appear = Math.min(Math.max((time.current - i * 0.04) / 0.35, 0), 1);
      const wave = Math.sin(time.current * 4 - i * 0.6) * fontSize * 0.07;

      letter.alpha = appear;
      letter.y = (1 - easeOutBack(appear)) * -fontSize + wave * appear;
    });
  });

  return letters.map(({ char, style, x }, i) => (
    <Text
      key={i}
      ref={el => (refs.current[i] = el)}
      text={char}
      style={style}
      anchor={0.5}
      x={x}
      alpha={0}
    />
  ));
};

const SpinRing = ({ radius, y }) => {
  const ref = useRef();

  useTick(delta => {
    if (ref.current) ref.current.rotation += delta * 0.06;
  });

  const draw = useCallback(
    g => {
      g.clear();

      [
        [0, loaderColors.accent],
        [Math.PI, loaderColors.accentAlt],
      ].forEach(([start, color]) => {
        g.lineStyle({ width: 6, color, cap: PIXI.LINE_CAP.ROUND });
        g.arc(0, 0, radius, start, start + Math.PI * 0.65);

        // separate the two arcs so no connecting line is drawn between them
        g.lineStyle(0);
        g.moveTo(-radius, 0);
      });

      g.lineStyle(0);
      g.beginFill('#FFFFFF');
      g.drawCircle(0, 0, radius * 0.2);
      g.endFill();
    },
    [radius]
  );

  return <Graphics ref={ref} draw={draw} y={y} />;
};

const SpinVelloLogo = ({ x, y, fontSize }) => {
  const [fontReady, setFontReady] = useState(false);

  // Pixi does not redraw text when a web font arrives later, so wait for it
  useEffect(() => {
    let mounted = true;
    const done = () => mounted && setFontReady(true);

    document.fonts.load(`700 ${fontSize}px ${FONT}`).then(done, done);

    return () => {
      mounted = false;
    };
  }, [fontSize]);

  return (
    <Container x={x} y={y}>
      <SpinRing radius={fontSize * 0.6} y={-fontSize * 1.6} />
      {fontReady && <Letters fontSize={fontSize} />}
    </Container>
  );
};

export default SpinVelloLogo;
