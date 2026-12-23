import store, { actions } from '../store';

const { dispatch } = store;

export const setIsBetButtonPressed = payload => {
  dispatch(actions.setIsBetButtonPressed(payload));
};
export const setReelsMovementSpeed = payload => {
  dispatch(actions.setReelsMovementSpeed(payload));
};
export const setSound = payload => {
  dispatch(actions.setSoundIsOn(payload));
};
export const setIsForceStop = payload => {
  dispatch(actions.setIsForceStop(payload));
};
