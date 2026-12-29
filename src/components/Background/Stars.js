import { Container, useTick } from '@pixi/react';
import { useEffect, useRef } from 'react';
import { Sprite, Texture } from 'pixi.js';
import { isMobileDevice, sceneWidth } from '../../constants';
import { getView } from '../../services/viewport';

const COUNT = isMobileDevice ? 2 : 4; // most stars seen at once
const ANGLE = Math.PI * 0.72; // falling down and to the left
const random = (from, to) => from + Math.random() * (to - from);

// a bright head with a tail that fades out behind it
const makeStar = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 24;
  const g = canvas.getContext('2d');
  const tail = g.createLinearGradient(0, 0, 244, 0);
  tail.addColorStop(0, 'rgba(150,190,255,0)');
  tail.addColorStop(1, 'rgba(255,255,255,0.95)');
  g.fillStyle = tail;
  g.beginPath();
  g.moveTo(0, 12);
  g.lineTo(244, 9);
  g.lineTo(244, 15);
  g.fill();
  const head = g.createRadialGradient(244, 12, 0, 244, 12, 12);
  head.addColorStop(0, 'rgba(255,255,255,1)');
  head.addColorStop(0.3, 'rgba(230,240,255,0.8)');
  head.addColorStop(1, 'rgba(150,190,255,0)');
  g.fillStyle = head;
  g.fillRect(232, 0, 24, 24);
  return Texture.from(canvas);
};

// where a star starts: on the web the board hides the middle, so use the sides
const startX = () => {
  const { x, width } = getView();
  if (isMobileDevice) {
    return random(x + 80, x + width + 120);
  }
  return Math.random() < 0.5
    ? random(x + 90, 330)
    : random(sceneWidth - 120, x + width + 150);
};

const launch = star => {
  star.age = 0;
  star.wait = random(20, 160); // frames before it shows up
  star.life = random(55, 90);
  star.speed = random(7, 11);
  star.sprite.x = startX();
  const { y, height } = getView();
  star.sprite.y = random(y - 40, y + height * 0.45);
  star.sprite.scale.set(random(0.45, 0.9));
  star.sprite.alpha = 0;
};

// A few falling stars behind the game
const Stars = () => {
  const contRef = useRef(null);
  const stars = useRef([]);

  useEffect(() => {
    const texture = makeStar();
    stars.current = Array.from({ length: COUNT }, () => {
      const sprite = new Sprite(texture);
      sprite.anchor.set(244 / 256, 0.5);
      sprite.rotation = ANGLE;
      contRef.current.addChild(sprite);
      const star = { sprite };
      launch(star);
      return star;
    });

    return () => {
      stars.current.forEach(star => star.sprite.destroy());
      stars.current = [];
    };
  }, []);

  useTick(delta => {
    stars.current.forEach(star => {
      if (star.wait > 0) {
        star.wait -= delta;
        return;
      }
      star.age += delta;
      if (star.age >= star.life) {
        launch(star);
        return;
      }
      star.sprite.x += Math.cos(ANGLE) * star.speed * delta;
      star.sprite.y += Math.sin(ANGLE) * star.speed * delta;
      star.sprite.alpha = Math.sin((Math.PI * star.age) / star.life);
    });
  });

  return <Container ref={contRef} name="stars" />;
};

export default Stars;
