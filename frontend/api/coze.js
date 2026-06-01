const request = require("../utils/request");

let cachedConfig = null;
let cachedScene = "";

function fetchCozeConfig(scene = "ai-service") {
  if (cachedConfig && cachedScene === scene) {
    return Promise.resolve(cachedConfig);
  }

  return request({
    url: "/coze/config",
    method: "GET",
    params: { scene }
  }).then((data) => {
    cachedConfig = data;
    cachedScene = scene;
    return data;
  });
}

function clearCozeConfigCache() {
  cachedConfig = null;
  cachedScene = "";
}

module.exports = {
  fetchCozeConfig,
  clearCozeConfigCache
};
