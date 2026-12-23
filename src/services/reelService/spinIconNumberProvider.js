import { iconsData } from '../../constants';

export class SpinIconNumberProvider {
  constructor(index) {
    this.fullSet = Object.keys(iconsData).filter(num => {
      if (
        (num == 1 ||
          num == 2 ||
          num == 3 ||
          num == 4 ||
          num == 5 ||
          num == 6 ||
          num == 7 ||
          num == 8 ||
          num == 9 ||
          num == 10) &&
        index == 5
      ) {
        return false;
      }
      return true;
    });
    this.lastIcon = null;
  }
  getNext(columnNumber) {
    const set = this.fullSet.filter(i => i !== this.lastIcon);
    this.lastIcon = set[Math.floor(Math.random() * set.length)];
    return this.lastIcon;
  }
}
