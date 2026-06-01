const app = getApp();
const { getMemberInfo } = require("../../api/member");
const { getPointBalance } = require("../../api/point");

Page({
  data: {
    navBarHeight: 0,
    userInfo: {},
    memberInfo: {},
    pointBalance: 0
  },
  onLoad() {
    this.setData({ navBarHeight: app.globalData.navBarHeight || 88 });
  },
  async onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 4 });
    }
    await this.loadProfileData();
  },
  async loadProfileData() {
    const userInfo = wx.getStorageSync("userInfo") || {};
    this.setData({ userInfo });
    try {
      const [memberInfo, pointInfo] = await Promise.all([getMemberInfo(), getPointBalance()]);
      this.setData({
        memberInfo,
        pointBalance: pointInfo.balance || 0
      });
    } catch (e) {}
  },
  goPoints() { wx.navigateTo({ url: '/pages/points/points' }); },
  goMyAppt() { wx.navigateTo({ url: '/pages/my-appt/my-appt' }); },
  goCalendar() { wx.navigateTo({ url: '/pages/calendar/calendar' }); },
  goShare() { wx.navigateTo({ url: '/pages/share/share' }); },
  goAi() { wx.switchTab({ url: '/pages/ai/ai' }); },
  editNick() { wx.showToast({ title: '修改昵称功能开发中', icon: 'none' }); },
  toastMsg(e) { wx.showToast({ title: e.currentTarget.dataset.msg, icon: 'none' }); }
});