class DataService {
  constructor() {
    if (!DataService.instance) {
      this._store = new Map();
      DataService.instance = this;
    }
    return DataService.instance;
  }

  add(key, value) {
    this._store.set(key, value);
  }

  get(key) {
    return this._store.get(key);
  }

  has(key) {
    return this._store.has(key);
  }

  update(key, value) {
    if (this._store.has(key)) {
      this._store.set(key, value);
    }
  }

  remove(key) {
    this._store.delete(key);
  }

  clear() {
    this._store.clear();
  }
}

const instance = new DataService();
export default instance;
