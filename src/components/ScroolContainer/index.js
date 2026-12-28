import { Container, Graphics, useTick } from '@pixi/react';
import { useRef, useEffect, useCallback } from 'react';
import * as PIXI from 'pixi.js';

function ScrollContainer({ width, height, contentX = 0, children }) {
  const barRef = useRef(null);
  const rootRef = useRef(null);
  const maskRef = useRef(null);
  const contentRef = useRef(null);
  const scrollY = useRef(0);
  const velocity = useRef(0);
  const drag = useRef({ active: false, startY: 0, startScroll: 0 });

  const drawMask = useCallback(
    g => {
      g.clear();
      g.beginFill(0xffffff);
      g.drawRect(0, 0, width, height);
      g.endFill();
    },
    [width, height]
  );

  useEffect(() => {
    velocity.current = 0;
    scrollY.current = 0;
    contentRef.current.y = 0;
  }, [children]);

  useEffect(() => {
    if (contentRef.current && maskRef.current) {
      contentRef.current.mask = maskRef.current;
    }
  }, []);

  // @pixi/react has no `wheel` prop, so subscribe on the container itself
  useEffect(() => {
    const root = rootRef.current;
    const onWheel = e => {
      // some browsers report the wheel in lines instead of pixels
      const delta = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;
      // velocity decays by 10% a frame, so this travels about `delta` pixels
      velocity.current -= delta * 0.1;
    };

    root.on('wheel', onWheel);
    return () => root.off('wheel', onWheel);
  }, []);

  const applyScroll = y => {
    scrollY.current = y;
    if (contentRef.current) contentRef.current.y = y;
  };

  const onDown = e => {
    drag.current.active = true;
    drag.current.startY = e.data.getLocalPosition(rootRef.current).y;
    drag.current.startScroll = scrollY.current;
  };

  const onUp = () => {
    drag.current.active = false;
  };

  const onMove = e => {
    if (!drag.current.active) return;
    const content = contentRef.current;
    if (!content) return;
    const totalHeight = content.height;
    if (totalHeight <= height) return;
    // in scene units, as the stage is scaled to the screen
    const dy =
      e.data.getLocalPosition(rootRef.current).y - drag.current.startY;
    applyScroll(
      Math.min(0, Math.max(height - totalHeight, drag.current.startScroll + dy))
    );
  };

  const drawScrollbar = totalHeight => {
    const bar = barRef.current;
    if (!bar) return;
    bar.clear();
    if (totalHeight <= height) return;

    const thumb = Math.max(40, (height * height) / totalHeight);
    const top =
      (-scrollY.current / (totalHeight - height)) * (height - thumb);
    bar.beginFill(0xffffff, 0.3);
    bar.drawRoundedRect(width - 8, top, 4, thumb, 2);
    bar.endFill();
  };

  useTick(() => {
    const content = contentRef.current;
    if (!content) return;
    const totalHeight = content.height;
    drawScrollbar(totalHeight);
    if (totalHeight <= height) return;
    if (!drag.current.active) {
      scrollY.current += velocity.current;
      if (scrollY.current > 0) scrollY.current = 0;
      if (scrollY.current < height - totalHeight)
        scrollY.current = height - totalHeight;
      velocity.current *= 0.9;
      if (Math.abs(velocity.current) < 0.1) velocity.current = 0;
      applyScroll(scrollY.current);
    }
  });

  return (
    <Container
      ref={rootRef}
      interactive={true}
      eventMode="static"
      hitArea={new PIXI.Rectangle(0, 0, width, height)}
      pointerdown={onDown}
      pointermove={onMove}
      pointerup={onUp}
      pointerupoutside={onUp}
    >
      <Graphics ref={maskRef} draw={drawMask} />
      <Container ref={contentRef} x={contentX}>
        {children}
      </Container>
      <Graphics ref={barRef} />
    </Container>
  );
}

export default ScrollContainer;
