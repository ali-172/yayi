const app = getApp();
const {
  getMyAppointments,
  getAppointmentDetail,
  cancelAppointment
} = require("../../api/appointment");

function toList(payload) {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.list)) return payload.list;
  return [];
}

function buildQrUrl(appointmentId, userId) {
  const text = `appt:${appointmentId}|user:${userId}`;
  return `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(text)}`;
}

Page({
  data: {
    navBarHeight: 0,
    appointments: [],
    pollingTimer: null,
    showQrModal: false,
    currentQrAppointment: null,
    qrImageUrl: "",
    verifyStatusText: "待核销"
  },
  onLoad() {
    this.setData({ navBarHeight: app.globalData.navBarHeight || 88 });
  },
  async onShow() {
    await this.loadAppointments();
  },
  onHide() {
    this.stopPolling();
  },
  onUnload() {
    this.stopPolling();
  },
  noop() {},
  goBack() { wx.navigateBack(); },

  async loadAppointments() {
    try {
      const data = await getMyAppointments({ pageSize: 30 });
      const appointments = toList(data).map((item) => {
        let statusText = "待核销";
        let statusClass = "tag-green";
        if (item.status === "verified") {
          statusText = "已完成";
          statusClass = "tag-blue";
        } else if (item.status === "cancelled") {
          statusText = "已取消";
          statusClass = "tag-orange";
        }
        return { ...item, statusText, statusClass };
      });
      this.setData({ appointments });
    } catch (error) {
      wx.showToast({ title: "预约列表加载失败", icon: "none" });
    }
  },

  async confirmCancel(e) {
    const appointmentId = e.currentTarget.dataset.id;
    wx.showModal({
      title: "确认取消",
      content: "确认取消该预约吗？",
      success: async ({ confirm }) => {
        if (!confirm) return;
        try {
          await cancelAppointment(appointmentId);
          wx.showToast({ title: "预约已取消", icon: "success" });
          await this.loadAppointments();
        } catch (error) {
          wx.showToast({ title: (error && error.message) || "取消失败", icon: "none" });
        }
      }
    });
  },

  async showQR(e) {
    const appointment = e.currentTarget.dataset.item;
    const userInfo = wx.getStorageSync("userInfo") || {};
    const qrImageUrl = buildQrUrl(appointment.id, userInfo.id || 0);

    this.setData({
      showQrModal: true,
      currentQrAppointment: appointment,
      qrImageUrl,
      verifyStatusText: "待核销"
    });

    this.startPolling(appointment.id);
  },

  closeQrModal() {
    this.stopPolling();
    this.setData({
      showQrModal: false,
      currentQrAppointment: null,
      qrImageUrl: ""
    });
  },

  startPolling(appointmentId) {
    this.stopPolling();
    const timer = setInterval(async () => {
      try {
        const detail = await getAppointmentDetail(appointmentId);
        if (detail.status === "verified") {
          this.setData({ verifyStatusText: "已核销" });
          this.stopPolling();
          wx.showToast({ title: "核销成功", icon: "success" });
          setTimeout(async () => {
            this.closeQrModal();
            await this.loadAppointments();
          }, 600);
          return;
        }
        if (detail.status === "cancelled") {
          this.setData({ verifyStatusText: "已取消" });
          this.stopPolling();
        }
      } catch (e) {}
    }, 5000);
    this.setData({ pollingTimer: timer });
  },

  stopPolling() {
    if (this.data.pollingTimer) {
      clearInterval(this.data.pollingTimer);
      this.setData({ pollingTimer: null });
    }
  },
});