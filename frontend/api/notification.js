const request = require("../utils/request");

function getNotificationList(params) {
  return request({
    url: "/notifications",
    method: "GET",
    params
  });
}

function getUnreadCount() {
  return request({
    url: "/notifications/unread-count",
    method: "GET"
  });
}

function markRead(id) {
  return request({
    url: `/notifications/${id}/read`,
    method: "PUT"
  });
}

function markAllRead() {
  return request({
    url: "/notifications/read-all",
    method: "PUT"
  });
}

module.exports = {
  getNotificationList,
  getUnreadCount,
  markRead,
  markAllRead
};
