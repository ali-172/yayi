const request = require("../utils/request");

function getActivityList(params) {
  return request({
    url: "/activities",
    method: "GET",
    params
  });
}

module.exports = {
  getActivityList
};
