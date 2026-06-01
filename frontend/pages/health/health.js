const app = getApp();
const { getMyProfile } = require("../../api/profile");
const { getMyReports } = require("../../api/report");
const { getMemberInfo } = require("../../api/member");

Page({
  data: {
    navBarHeight: 0,
    profile: null,
    reports: [],
    memberInfo: {},
    score: 90
  },
  onLoad() {
    this.setData({ navBarHeight: app.globalData.navBarHeight || 88 });
  },
  async onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 3 });
    }
    await this.loadHealthData();
  },
  async loadHealthData() {
    const userInfo = wx.getStorageSync("userInfo") || {};
    try {
      const [memberInfo, reportData] = await Promise.all([
        getMemberInfo(),
        getMyReports({ pageSize: 10 })
      ]);

      this.setData({
        memberInfo,
        reports: (reportData.list || []).slice(0, 5),
        score: Math.max(70, 100 - ((reportData.total || 0) * 2))
      });
    } catch (e) {}

    if (userInfo.id) {
      try {
        const profile = await getMyProfile(userInfo.id);
        this.setData({ profile });
      } catch (e) {}
    }
  },
  showQR() {
    wx.navigateTo({ url: "/pages/my-appt/my-appt" });
  },
  goReportImage(e) {
    const reportId = e && e.currentTarget && e.currentTarget.dataset ? e.currentTarget.dataset.id : "";
    if (!reportId) {
      wx.showToast({ title: "报告不存在", icon: "none" });
      return;
    }
    wx.navigateTo({ url: `/pages/report-image/report-image?reportId=${reportId}` });
  },
  goReportDetail(e) {
    const reportId = e && e.currentTarget && e.currentTarget.dataset ? e.currentTarget.dataset.id : "";
    if (!reportId) {
      wx.showToast({ title: "报告不存在", icon: "none" });
      return;
    }
    wx.navigateTo({ url: `/pages/report-detail/report-detail?reportId=${reportId}` });
  },
  toastMsg() {
    wx.showToast({ title: '暂无更早记录', icon: 'none' });
  }
});