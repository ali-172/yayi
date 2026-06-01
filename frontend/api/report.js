const request = require("../utils/request");

function getMyReports(params) {
  return request({
    url: "/examination-reports/my-reports",
    method: "GET",
    params
  });
}

function getReportDetail(reportId) {
  return request({
    url: `/examination-reports/my-reports/${reportId}`,
    method: "GET"
  });
}

module.exports = {
  getMyReports,
  getReportDetail
};
