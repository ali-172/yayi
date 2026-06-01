const app = getApp();
Page({
  data: { navBarHeight: 0 },
  onLoad() { this.setData({ navBarHeight: app.globalData.navBarHeight || 88 }); },
  goBack() { wx.navigateBack(); },
  goHome() { wx.switchTab({ url: '/pages/home/home' }); },
  goAppt() { wx.switchTab({ url: '/pages/appt/appt' }); },
  goServiceDetail() { wx.navigateTo({ url: '/pages/service-detail/service-detail' }); }
});