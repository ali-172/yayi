const request = require("../utils/request");

function getMyProfile(userId) {
  return request({
    url: `/customer-profiles/user/${userId}`,
    method: "GET"
  });
}

module.exports = {
  getMyProfile
};
