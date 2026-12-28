import { useSyncExternalStore } from 'react';
import { sceneHeight, sceneWidth } from '../constants';

// The visible area in scene units. On phones the canvas fills the whole screen
// and the design sits centred inside it, so x and y are zero or negative.
let view = { x: 0, y: 0, width: sceneWidth, height: sceneHeight };
const listeners = new Set();

export const getView = () => view;

export const setView = next => {
  view = next;
  listeners.forEach(listener => listener());
};

const subscribe = listener => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useView = () => useSyncExternalStore(subscribe, getView);
