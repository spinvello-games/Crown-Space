import { Pool } from '../reelService/pool';
import { Spine } from '../elementTypes/spine';
import { iconsData } from '../../constants';

let instance = null;
export class IconsPool {
  constructor() {
    if (instance) return instance;
    this.pools = {};
    this.initialize();
    instance = this;
  }

  initialize() {
    for (let iconNumber in iconsData) {
      if (iconsData[iconNumber].spine)
        this.pools[iconNumber] = new Pool(
          i =>
            new Spine({
              elementId: 'icon' + iconNumber + '_' + i,
              key: iconNumber,
            })
        );
    }
  }
  get(iconNumber, parent) {
    const icon = this.pools[iconNumber].getInstance();
    parent.addChild(icon);
    return icon;
  }
  store(iconNumber, icon) {
    this.pools[iconNumber].storeInstance(icon);
  }
}
