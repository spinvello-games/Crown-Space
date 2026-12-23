import { Container, Sprite } from '@pixi/react';
import { manifest } from '../../resources';
import { isMobileDevice } from '../../constants';

const boardData = [[], [], [], [], []];

const Board = () => {
  return (
    <Container
      name="board"
      x={isMobileDevice ? 42 : 370}
      y={isMobileDevice ? 235 : 280}
    >
      {boardData.map((item, i) => (
        <Container
          scale={isMobileDevice ? 1 : 2}
          name={`reel_${i + 1}`}
          x={i * (isMobileDevice ? 73 : 73 * 2)}
          key={`reel_${i + 1}`}
        >
          <Sprite image={manifest.assets.reelGlow} x={-37} anchor={0.5} />
          <Sprite image={manifest.assets.reelBg} anchor={0.5} />
          <Sprite
            image={manifest.assets.oneSymbolBg}
            anchor={0.5}
            scale={{ x: 0.5, y: 1.5 }}
          />
          {boardData?.length - 1 === i && (
            <Sprite image={manifest.assets.reelGlow} x={36} anchor={0.5} />
          )}
        </Container>
      ))}
    </Container>
  );
};

export default Board;
