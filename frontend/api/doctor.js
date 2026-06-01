const request = require("../utils/request");

function getDoctorList(params) {
  return request({
    url: "/doctors",
    method: "GET",
    params
  });
}

module.exports = {
  getDoctorList
};
