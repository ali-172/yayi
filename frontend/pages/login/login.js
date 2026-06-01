const { wxLogin } = require("../../api/auth");

Page({
  doLogin() {
    wx.showLoading({ title: "登录中" });
    wx.login({
      success: async ({ code }) => {
        if (!code) {
          wx.hideLoading();
          wx.showToast({ title: "微信登录失败", icon: "none" });
          return;
        }

        try {
          const data = await wxLogin(code);
          wx.setStorageSync("token", data.token || "");
          wx.setStorageSync("userInfo", data.user || {});
          wx.hideLoading();
          wx.showToast({ title: "登录成功", icon: "success" });
          setTimeout(() => {
            wx.switchTab({ url: "/pages/home/home" });
          }, 500);
        } catch (error) {
          wx.hideLoading();
          wx.showToast({
            title: (error && error.message) || "登录失败",
            icon: "none"
          });
        }
      },
      fail: () => {
        wx.hideLoading();
        wx.showToast({ title: "获取微信凭证失败", icon: "none" });
      }
    });
  }
});