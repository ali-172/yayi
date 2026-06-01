const request = require("../utils/request");

function getBannerList(params) {
  return request({
    url: "/banners",
    method: "GET",
    params
  });
}

module.exports = {
  getBannerList
};
