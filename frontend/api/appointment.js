const request = require("../utils/request");

function getAvailableSlots(params) {
  return request({
    url: "/appointments/available-slots",
    method: "GET",
    params
  });
}

function createAppointment(data) {
  return request({
    url: "/appointments",
    method: "POST",
    data
  });
}

function getMyAppointments(params) {
  return request({
    url: "/appointments",
    method: "GET",
    params: { ...(params || {}), my: "true" }
  });
}

function getAppointmentDetail(id) {
  return request({
    url: `/appointments/${id}`,
    method: "GET"
  });
}

function cancelAppointment(id) {
  return request({
    url: `/appointments/${id}/cancel`,
    method: "PUT"
  });
}

module.exports = {
  getAvailableSlots,
  createAppointment,
  getMyAppointments,
  getAppointmentDetail,
  cancelAppointment
};
