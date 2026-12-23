import { Container, Graphics, useTick } from '@pixi/react';
import { useRef, useEffect, useCallback } from 'react';
import * as PIXI from 'pixi.js';

function ScrollContainer({ width, height, scrollSpeed = 40, children }) {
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
    scrollY.current = 0;
    contentRef.current.y = 0;
  }, [children]);

  useEffect(() => {
    if (contentRef.current && maskRef.current) {
      contentRef.current.mask = maskRef.current;
    }
  }, []);

  const applyScroll = y => {
    scrollY.current = y;
    if (contentRef.current) contentRef.current.y = y;
  };

  const onWheel = e => {
    const content = contentRef.current;
    if (!content) return;
    const totalHeight = content.height;
    if (totalHeight <= height) return;
    velocity.current += -e.deltaY * (scrollSpeed / 10);
  };

  const onDown = e => {
    drag.current.active = true;
    drag.current.startY = e.data.global.y;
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
    const dy = e.data.global.y - drag.current.startY;
    applyScroll(
      Math.min(0, Math.max(height - totalHeight, drag.current.startScroll + dy))
    );
  };

  useTick(() => {
    const content = contentRef.current;
    if (!content) return;
    const totalHeight = content.height;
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
      interactive={true}
      eventMode="static"
      hitArea={new PIXI.Rectangle(0, 0, width, height)}
      wheel={onWheel}
      pointerdown={onDown}
      pointermove={onMove}
      pointerup={onUp}
      pointerupoutside={onUp}
    >
      <Graphics ref={maskRef} draw={drawMask} />
      <Container ref={contentRef}>{children}</Container>
    </Container>
  );
}

export default ScrollContainer;
