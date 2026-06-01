const app = getApp();
const { getStoreList } = require("../../api/store");
const { normalizeImageUrl } = require("../../utils/image");

function toList(payload) {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.list)) return payload.list;
  return [];
}

Page({
  data: {
    navBarHeight: 0,
    loading: false,
    stores: []
  },
  onLoad() {
    this.setData({
      navBarHeight: app.globalData.navBarHeight || 88
    });
    this.loadStores();
  },
  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 1
      });
    }
  },
  async loadStores() {
    this.setData({ loading: true });
    try {
      const data = await getStoreList({ pageSize: 20 });
      const stores = toList(data).map((item) => ({
        ...item,
        image_url: normalizeImageUrl(item.image_url)
      }));
      this.setData({ stores });
    } catch (error) {
      this.setData({ stores: [] });
      wx.showToast({ title: "门店加载失败", icon: "none" });
    } finally {
      this.setData({ loading: false });
    }
  },
  goBooking() {
    wx.navigateTo({ url: '/pages/booking/booking' });
  },
  goBookingWithStore(e) {
    const storeId = e.currentTarget.dataset.id;
    const url = storeId ? `/pages/booking/booking?storeId=${storeId}` : '/pages/booking/booking';
    wx.navigateTo({ url });
  },
  toastMsg() {
    wx.showToast({ title: '搜索功能开发中', icon: 'none' });
  }
});