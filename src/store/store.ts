import { combineReducers, configureStore } from '@reduxjs/toolkit';
import type { UnknownAction } from '@reduxjs/toolkit';
import stages, { stagesAction } from './stage-sclice';
import lov from './lov-slice';
import fileSlice from './file-slice';
import authSlice from './auth-slice';

const combinedReducer = combineReducers({
  lov: lov.reducer,
  files: fileSlice.reducer,
  stages: stages.reducer,
  token: authSlice.reducer,
});

export const RESET_STORE = 'store/resetStore';

/* Action creator: clears all slices and returns the store to its initial state. */
export const resetStore = () => ({ type: RESET_STORE });

const rootReducer = (state: Parameters<typeof combinedReducer>[0], action: UnknownAction) => {
  if (action.type === 'logout/sessionLogout') {
    // check for action type
    state = undefined;
  }
  if (action.type === 'logout/initialState') {
    return {
      ...state,
    };
  }
  if (action.type === RESET_STORE) {
    return {
      lov: lov.getInitialState(),
      files: fileSlice.getInitialState(),
      token: authSlice.getInitialState(),
      stages: stages.reducer(state?.stages, stagesAction.resetStore()),
    };
  }
  return combinedReducer(state, action);
};

export const store = configureStore({
  reducer: rootReducer,
  devTools: `${import.meta.env.VITE_REDUX_TOOLKIT}` === 'true',
});

export type RootState = ReturnType<typeof store.getState>;

export type AppDispatch = typeof store.dispatch;
