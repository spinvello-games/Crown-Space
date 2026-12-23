import { Assets as PixiAssets } from 'pixi.js';

const ResourceLoader = ({ assets, onProgress, loader }) => {
  let progress = 0;
  const assetKeys = Object.keys(assets);
  const progressStep = 100 / assetKeys.length;

  const reportProgress = () => {
    if (typeof onProgress === 'function') {
      progress += progressStep;
      onProgress(Math.round(progress));
    }
  };

  const buildPixiConfig = (input, config) => {
    if (typeof input === 'object') {
      if (input.spineAtlasFile) {
        config.src = input.src;
        config.data.spineAtlasFile = input.spineAtlasFile;
      } else {
        config.src = input.src;
      }
    } else {
      config.src = input;
    }
  };

  const pixiLoad = config => {
    PixiAssets.add(config);
    return PixiAssets.load(config.alias);
  };

  if (loader === 'pixi') {
    return Promise.allSettled(
      assetKeys.map(key => {
        const value = assets[key];
        const isArray = Array.isArray(value);
        const config = { alias: key, data: {} };

        buildPixiConfig(isArray ? value[0] : value, config);

        if (isArray) {
          return new Promise(resolve => {
            const finish = () => {
              reportProgress();
              resolve();
            };

            fetch(config.src)
              .then(res => {
                if (!res.ok) throw new Error(res.url);
                return pixiLoad(config).then(finish);
              })
              .catch(() => {
                const fallback = value[1];

                if (fallback) {
                  buildPixiConfig(fallback, config);
                  pixiLoad(config)
                    .catch(err => console.error(err, 'Fallback load failed'))
                    .finally(finish);
                } else {
                  finish();
                }
              });
          });
        }

        return new Promise(resolve => {
          pixiLoad(config)
            .catch(err => console.error(err, 'Asset load error'))
            .finally(() => {
              reportProgress();
              resolve();
            });
        });
      })
    );
  }

  return Promise.all(
    assetKeys.map(key =>
      fetch(assets[key])
        .catch(() =>
          console.error(
            `ResourceLoader: file not found → ${key}: ${assets[key]}`
          )
        )
        .finally(reportProgress)
    )
  );
};

export default ResourceLoader;
