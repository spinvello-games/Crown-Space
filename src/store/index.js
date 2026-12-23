import { configureStore, createSlice } from '@reduxjs/toolkit';
import gameReducer from './reducers/game.reducer';
import initialReducers from './reducers/initial.reducers';
import middleware from './reducers/middleware';

const gameSlice = createSlice({
  name: 'game',
  initialState: {
    assetsLoading: true,
    isBetButtonPressed: false,
    isForceStop: null,
    reelsMovementSpeed: 30,
    popup: { name: '' },
    winData: [],
    expandingWilds: [],
    autoPlay: { count: 0, started: false },
  },
  reducers: {
    ...gameReducer,
    ...initialReducers,
  },
});

const store = configureStore({
  reducer: gameSlice.reducer,
  middleware: getDefaultMiddleware => getDefaultMiddleware().concat(middleware),
  devTools: true,
});

export const actions = gameSlice.actions;
export default store;
