const request = require("../utils/request");

function getStoreList(params) {
  return request({
    url: "/stores",
    method: "GET",
    params
  });
}

function getStoreServices(storeId) {
  return request({
    url: `/stores/${storeId}/services`,
    method: "GET"
  });
}

module.exports = {
  getStoreList,
  getStoreServices
};
