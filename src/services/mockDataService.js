import { paylinesData } from '../../paylines';

let spinId = 777600;
let mockBalance = 10000;

const CROWN = 9;
const SCATTER = 11;
const DOLLAR = 10;
const PAYING_SYMBOLS = [1, 2, 3, 4, 5, 6, 7, 8, 10];

// how lively the mock game is
const WIN_CHANCE = 0.65;
const SECOND_LINE_CHANCE = 0.3;
const CROWN_CHANCE = 0.3;
const SCATTER_CHANCE = 0.12;
const SCATTER_WIN_CHANCE = 0.15;
const SCATTER_ODDS = { 3: 2, 4: 10, 5: 50 };

export const getMockInitialState = () => ({
  matrix: [
    [8, 1, 4],
    [8, 3, 7],
    [8, 5, 2],
    [6, 4, 9],
    [8, 7, 5],
  ],
  balance: mockBalance,
  currencyCode: 'FUN',
  precision: 2,
  quickBets: [0.2, 0.5, 1, 2, 5, 10, 20, 50],
  defaultBetAmount: 0.2,
  lastWin: 0,
  totalWin: 0,
});

const randomItem = list => list[Math.floor(Math.random() * list.length)];

// puts the same symbol on the first 3, 4 or 5 reels of a random line
const addWinningLine = matrix => {
  const symbol = randomItem(PAYING_SYMBOLS);
  const roll = Math.random();
  const count = roll < 0.6 ? 3 : roll < 0.88 ? 4 : 5;
  const positions = paylinesData.paylines[
    1 + Math.floor(Math.random() * 20)
  ].slice(0, count);
  positions.forEach(({ row, col }) => {
    matrix[col][row] = symbol;
  });
  return positions;
};

// puts 3 or more scatters anywhere, one per reel and never on a crown reel
const addScatterWin = matrix => {
  // the game animates dollars together with scatters, so none may stay
  matrix.forEach(reel =>
    reel.forEach((symbol, row) => {
      if (symbol === DOLLAR)
        reel[row] = randomItem(PAYING_SYMBOLS.filter(s => s !== DOLLAR));
    })
  );
  const reels = matrix
    .filter(reel => !reel.includes(CROWN))
    .sort(() => Math.random() - 0.5);
  const roll = Math.random();
  const count = roll < 0.75 ? 3 : roll < 0.95 ? 4 : 5;
  reels.slice(0, count).forEach(reel => {
    reel[Math.floor(Math.random() * 3)] = SCATTER;
  });
};

const createMatrix = () => {
  const matrix = Array.from({ length: 5 }, () =>
    Array.from({ length: 3 }, () => randomItem(PAYING_SYMBOLS))
  );
  let line = [];
  if (Math.random() < WIN_CHANCE) {
    line = addWinningLine(matrix);
    if (Math.random() < SECOND_LINE_CHANCE) addWinningLine(matrix);
  }
  // the crown lands on reels 2-4, at most one per reel
  if (Math.random() < CROWN_CHANCE) {
    const col = 1 + Math.floor(Math.random() * 3);
    const onLine = line.find(position => position.col === col);
    matrix[col][onLine ? onLine.row : Math.floor(Math.random() * 3)] = CROWN;
  }
  if (Math.random() < SCATTER_WIN_CHANCE) {
    addScatterWin(matrix);
  } else if (Math.random() < SCATTER_CHANCE) {
    matrix[randomItem([0, 4])][Math.floor(Math.random() * 3)] = SCATTER;
  }
  return matrix;
};

const getPaylineSymbols = (matrix, lineNumber) =>
  paylinesData.paylines[lineNumber].map(({ row, col }) => matrix[col][row]);

const evaluateLine = (matrix, lineNumber) => {
  const symbols = getPaylineSymbols(matrix, lineNumber);
  const first = symbols.find(symbol => symbol !== CROWN);
  if (!first || first === SCATTER) return null;

  let count = 0;
  for (const symbol of symbols) {
    if (symbol === first || symbol === CROWN) count++;
    else break;
  }

  if (count < 3) return null;

  const lineOdds = { 1: 2, 2: 2.5, 3: 3, 4: 4, 5: 5, 6: 6, 7: 8, 8: 10 };
  return { symbol: first, count, lineOdd: lineOdds[first] || 1.5 };
};

export const generateMockSpin = bet => {
  spinId++;
  mockBalance = Math.max(0, Number((mockBalance - bet).toFixed(2)));

  const matrix = createMatrix();
  // a crown fills its whole reel before the lines are counted
  const expanded = matrix.map(reel =>
    reel.includes(CROWN) ? [CROWN, CROWN, CROWN] : reel
  );
  const wins = [];

  // the game shows a scatter win as line 0
  const scatters = matrix.flat().filter(symbol => symbol === SCATTER).length;
  if (SCATTER_ODDS[scatters]) {
    const lineWinAmount = Number((bet * SCATTER_ODDS[scatters]).toFixed(2));
    wins.push({
      symbol: SCATTER,
      line: 0,
      count: scatters,
      lineOdd: SCATTER_ODDS[scatters],
      lineWinAmount,
      lineWinCoinAmount: lineWinAmount,
    });
  }

  for (let line = 1; line <= 20; line++) {
    const win = evaluateLine(expanded, line);
    if (!win) continue;

    const lineWinAmount = Number((bet * win.lineOdd).toFixed(2));
    wins.push({
      symbol: win.symbol,
      line,
      count: win.count,
      lineOdd: win.lineOdd,
      lineWinAmount,
      lineWinCoinAmount: lineWinAmount,
    });
  }

  const winAmount = Number(
    wins.reduce((total, win) => total + win.lineWinAmount, 0).toFixed(2)
  );
  const odd = winAmount ? Number((winAmount / bet).toFixed(2)) : 0;
  mockBalance = Number((mockBalance + winAmount).toFixed(2));

  const expandingWild = matrix.map((reel, col) =>
    reel.includes(CROWN) && wins.some(win => win.line && win.count > col)
      ? CROWN
      : 0
  );

  return {
    result: {
      spinId,
      balance: mockBalance,
      maxWin: false,
      winAmount,
      odd,
      result: {
        matrix,
        additional: { wins, expandingWild },
      },
      freeSpinCount: 0,
      gambleInfo: winAmount ? 6 : null,
      freeBetInfo: null,
      bonusType: null,
      responseCode: 10,
    },
    actionType: 'Spin',
    responseCode: 10,
  };
};
