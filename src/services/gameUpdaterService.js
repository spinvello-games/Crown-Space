let gameLoopParticipants = [];
let game;
export function initGameLoopManager(app) {
  game = app;
  game.ticker.add(loop);
}
function loop() {
  gameLoopParticipants.forEach(actionInfo => {
    actionInfo.callback.call(
      actionInfo.context,
      game.ticker.lastTime + game.ticker.elapsedMS
    );
  });
}
export function addToGameLoop(callback, context) {
  gameLoopParticipants.push({ callback, context });
}
export function removeFromGameLoop(callback, context) {
  gameLoopParticipants = gameLoopParticipants.filter(
    executable =>
      executable.callback !== callback || executable.context !== context
  );
}
export function clearGameLoopManager() {
  gameLoopParticipants.forEach(executable => {
    game.ticker.remove(executable.callback, executable.context);
  });
  gameLoopParticipants.length = 0;
  game = null;
}
export function getGameLastTime() {
  return game.ticker.lastTime;
}
