const request = require("../utils/request");

function getServiceList(params) {
  return request({
    url: "/services",
    method: "GET",
    params
  });
}

function getServiceDoctors(serviceId, storeId) {
  return request({
    url: `/services/${serviceId}/doctors`,
    method: "GET",
    params: storeId ? { store_id: storeId } : {}
  });
}

module.exports = {
  getServiceList,
  getServiceDoctors
};
