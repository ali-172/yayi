const app = getApp();
const { getBannerList } = require("../../api/banner");
const { getActivityList } = require("../../api/activity");
const { getServiceList } = require("../../api/service");
const { getStoreList } = require("../../api/store");
const { getNotificationList, getUnreadCount, markAllRead } = require("../../api/notification");
const { normalizeImageUrl } = require("../../utils/image");

function toList(payload) {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.list)) return payload.list;
  return [];
}

function normalizeListImage(list) {
  return toList(list).map((item) => ({
    ...item,
    image_url: normalizeImageUrl(item && item.image_url)
  }));
}

Page({
  data: {
    navBarHeight: 0,
    bannerCur: 0,
    banners: [],
    activities: [],
    services: [],
    stores: [],
    unreadCount: 0,
    notificationList: []
  },
  async onLoad() {
    this.setData({
      navBarHeight: app.globalData.navBarHeight || 88
    });
    await this.loadHomeData();
  },
  async onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 0
      });
    }
    await this.loadUnreadCount();
  },
  goBannerDetail() { wx.navigateTo({ url: '/pages/banner-detail/banner-detail' }); },
  goEventDetail() { wx.navigateTo({ url: '/pages/event-detail/event-detail' }); },
  goServiceDetail() { wx.navigateTo({ url: '/pages/service-detail/service-detail' }); },
  goStoreDetail() { wx.navigateTo({ url: '/pages/store-detail/store-detail' }); },
  goBooking() { wx.navigateTo({ url: '/pages/booking/booking' }); },
  bannerChange(e) { this.setData({ bannerCur: e.detail.current }); },
  toastMsg() { wx.showToast({ title: '敬请期待', icon: 'none' }); },

  async loadUnreadCount() {
    try {
      const data = await getUnreadCount();
      this.setData({ unreadCount: data.count || 0 });
    } catch (e) {
      this.setData({ unreadCount: 0 });
    }
  },

  async loadHomeData() {
    try {
      const [bannerData, activityData, serviceData, storeData, notificationData] = await Promise.all([
        getBannerList({ pageSize: 6, status: "active" }),
        getActivityList({ pageSize: 6, status: "active" }),
        getServiceList({ pageSize: 8 }),
        getStoreList({ pageSize: 6 }),
        getNotificationList({ pageSize: 5 })
      ]);

      const banners = normalizeListImage(bannerData).map((item, index) => ({
        ...item,
        t: item.title || `推荐活动 ${index + 1}`,
        s: item.detail_content || "点击查看详情",
        bg: item.image_url
          ? `url(${item.image_url}) center/cover no-repeat`
          : "linear-gradient(135deg,#c8d6d0,#5a9a84,#3d7d68)"
      }));

      this.setData({
        banners,
        activities: normalizeListImage(activityData).slice(0, 3),
        services: normalizeListImage(serviceData).slice(0, 6),
        stores: normalizeListImage(storeData).slice(0, 2),
        notificationList: toList(notificationData)
      });
      await this.loadUnreadCount();
    } catch (error) {
      wx.showToast({ title: "首页数据加载失败", icon: "none" });
    }
  },

  async openNotifications() {
    try {
      const data = await getNotificationList({ pageSize: 8 });
      const list = toList(data);
      if (!list.length) {
        wx.showToast({ title: "暂无通知", icon: "none" });
        return;
      }
      const content = list
        .slice(0, 5)
        .map((item) => `• ${item.title}`)
        .join("\n");

      wx.showModal({
        title: "通知中心",
        content,
        showCancel: false
      });

      await markAllRead();
      this.setData({ unreadCount: 0, notificationList: list.map((item) => ({ ...item, is_read: true })) });
    } catch (error) {
      wx.showToast({ title: "通知加载失败", icon: "none" });
    }
  }
});