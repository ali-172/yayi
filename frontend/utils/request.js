const DEFAULT_BASE_URL = "http://localhost:3000/api";

function getBaseUrl() {
  const cachedBase = wx.getStorageSync("apiBase");
  const base = cachedBase || DEFAULT_BASE_URL;
  return base.replace(/\/+$/, "");
}

function clearAuthAndRedirect() {
  wx.removeStorageSync("token");
  wx.removeStorageSync("userInfo");
  const pages = getCurrentPages();
  const currentRoute = pages.length ? pages[pages.length - 1].route : "";
  if (currentRoute !== "pages/login/login") {
    wx.reLaunch({ url: "/pages/login/login" });
  }
}

function request(options) {
  const {
    url,
    method = "GET",
    data = {},
    params,
    header = {},
    raw = false,
    silent = false
  } = options || {};

  return new Promise((resolve, reject) => {
    const token = wx.getStorageSync("token");
    const requestData = method.toUpperCase() === "GET" ? (params || data || {}) : (data || {});

    wx.request({
      url: `${getBaseUrl()}${url}`,
      method,
      data: requestData,
      header: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...header
      },
      success(res) {
        const body = res.data || {};

        if (res.statusCode === 401) {
          clearAuthAndRedirect();
          reject(body);
          return;
        }

        if (res.statusCode < 200 || res.statusCode >= 300) {
          if (!silent) {
            wx.showToast({ title: body.message || "请求失败", icon: "none" });
          }
          reject(body);
          return;
        }

        if (body.success === false) {
          if (!silent) {
            wx.showToast({ title: body.message || "请求失败", icon: "none" });
          }
          reject(body);
          return;
        }

        if (raw) {
          resolve(body);
          return;
        }

        resolve(body.data !== undefined ? body.data : body);
      },
      fail(err) {
        if (!silent) {
          wx.showToast({ title: "网络错误，请稍后重试", icon: "none" });
        }
        reject(err);
      }
    });
  });
}

module.exports = request;
