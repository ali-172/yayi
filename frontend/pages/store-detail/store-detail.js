const app = getApp();
Page({
  data: { navBarHeight: 0 },
  onLoad() { this.setData({ navBarHeight: app.globalData.navBarHeight || 88 }); },
  goBack() { wx.navigateBack(); },
  goHome() { wx.switchTab({ url: '/pages/home/home' }); },
  goBooking() { wx.navigateTo({ url: '/pages/booking/booking' }); },
  toastMsg(e) { wx.showToast({ title: e.currentTarget.dataset.msg, icon: 'none' }); }
});