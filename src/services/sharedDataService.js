const SharedDataService = (() => {
  let data = {};
  const listeners = new Set();

  return {
    // Get a value
    get(key) {
      return data[key];
    },

    // Set a value
    set(key, value) {
      data[key] = value;
    },

    // Get all data
    getAll() {
      return { ...data };
    },
  };
})();

export default SharedDataService;
