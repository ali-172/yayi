const request = require("../utils/request");

function getMemberInfo() {
  return request({
    url: "/member/info",
    method: "GET"
  });
}

module.exports = {
  getMemberInfo
};
