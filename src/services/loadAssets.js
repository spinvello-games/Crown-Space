import ResourceLoadService from './resourceLoadService';
import * as PIXI from 'pixi.js';
import store, { actions } from '../store';

export const loadAssets = async (beforeLoadAssets, afterLoadAssets) => {
  const { cssBeforeLoadImages, ...restBeforeLoadAssets } = beforeLoadAssets;

  const _beforeLoadAssets = {
    ...restBeforeLoadAssets,
  };

  await ResourceLoadService({
    loader: 'pixi',
    assets: _beforeLoadAssets,
    onProgress: assetsLoadByPercent =>
      store.dispatch(actions.setLoadingPercentage(assetsLoadByPercent)),
  });

  store.dispatch(actions.setAssetsLoading(false));
};
export const getAssetsFromPixiCache = key => {
  const res = PIXI.Cache.get(key);

  if (!res) {
    console.error(`Asset with key "${key}" not found in PIXI.Cache`);
  }

  return res;
};
