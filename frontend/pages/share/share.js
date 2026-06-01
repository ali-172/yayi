const app = getApp();
const { getShareCode } = require("../../api/point");

Page({
  data: {
    navBarHeight: 0,
    qrCode: "",
    shareRatio: "20%",
    levelName: "尊享"
  },
  async onLoad() {
    this.setData({ navBarHeight: app.globalData.navBarHeight || 88 });
    await this.loadShareCode();
  },
  async loadShareCode() {
    try {
      const data = await getShareCode();
      this.setData({ qrCode: data.qrcode || "" });
    } catch (e) {
      wx.showToast({ title: "分享码加载失败", icon: "none" });
    }
  },
  goBack() { wx.navigateBack(); }
});