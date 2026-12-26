import { paylinesData } from '../../paylines';

let spinId = 777600;
let mockBalance = 10000;

const SYMBOLS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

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

const randomSymbol = () =>
  SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];

const createMatrix = () =>
  Array.from({ length: 5 }, () =>
    Array.from({ length: 3 }, () => randomSymbol())
  );

const getPaylineSymbols = (matrix, lineNumber) =>
  paylinesData.paylines[lineNumber].map(({ row, col }) => matrix[col][row]);

const evaluateLine = (matrix, lineNumber) => {
  const symbols = getPaylineSymbols(matrix, lineNumber);
  const first = symbols.find(symbol => symbol !== 9);
  if (!first) return null;

  let count = 0;
  for (const symbol of symbols) {
    if (symbol === first || symbol === 9) count++;
    else break;
  }

  if (count < 3) return null;

  const lineOdds = { 1: 2, 2: 2.5, 3: 3, 4: 4, 5: 5, 6: 6, 7: 8, 8: 10 };
  return { symbol: first, count, lineOdd: lineOdds[first] || 1.5 };
};

export const generateMockSpin = bet => {
  spinId++;
  mockBalance = Math.max(0, Number((mockBalance - bet).toFixed(2)));

  const matrix = [[10, 1, 11], [10, 3, 7], [10, 5, 2], [6, 11, 9], [8, 7, 5]];
  const wins = [];

  for (let line = 1; line <= 20; line++) {
    const win = evaluateLine(matrix, line);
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

  const expandingWild = Array.from({ length: 5 }, (_, col) =>
    matrix[col].includes(9) ? 9 : 0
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
