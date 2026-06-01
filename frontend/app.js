App({
  onLaunch: function () {
    wx.getSystemInfo({
      success: (res) => {
        this.globalData.statusBarHeight = res.statusBarHeight;
        this.globalData.navBarHeight = res.statusBarHeight + 44;
      }
    })
  },
  globalData: {
    statusBarHeight: 0,
    navBarHeight: 0
  }
})