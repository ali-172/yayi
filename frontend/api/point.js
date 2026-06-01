const request = require("../utils/request");

function getPointBalance() {
  return request({
    url: "/points/balance",
    method: "GET"
  });
}

function getPointTransactions(params) {
  return request({
    url: "/points/transactions",
    method: "GET",
    params
  });
}

function getShareCode() {
  return request({
    url: "/points/share-code",
    method: "GET"
  });
}

module.exports = {
  getPointBalance,
  getPointTransactions,
  getShareCode
};
