const request = require("../utils/request");

function wxLogin(code) {
  return request({
    url: "/auth/wxlogin",
    method: "POST",
    data: { code }
  });
}

function getMe() {
  return request({
    url: "/auth/me",
    method: "GET"
  });
}

module.exports = {
  wxLogin,
  getMe
};
