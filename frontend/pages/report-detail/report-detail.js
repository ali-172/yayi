const app = getApp();
const { getReportDetail } = require("../../api/report");
const { normalizeImageList: normalizeRemoteImageList } = require("../../utils/image");

function normalizeImageList(report) {
  const value = report && report.report_images;
  return normalizeRemoteImageList(value);
}

function pickSummary(report) {
  return (
    report.doctor_advice ||
    report.summary ||
    report.report_summary ||
    report.conclusion ||
    "暂无总结"
  );
}

Page({
  data: {
    navBarHeight: 0,
    reportId: "",
    loading: true,
    report: null,
    imageList: [],
    summaryText: "",
    ratingClass: "good"
  },
  onLoad(options) {
    const reportId = (options && (options.reportId || options.id)) || "";
    this.setData({
      navBarHeight: app.globalData.navBarHeight || 88,
      reportId
    });
    if (!reportId) {
      this.setData({ loading: false });
      wx.showToast({ title: "缺少报告ID", icon: "none" });
      return;
    }
    this.loadReport(reportId);
  },
  async loadReport(reportId) {
    try {
      this.setData({ loading: true });
      const report = await getReportDetail(reportId);
      const imageList = normalizeImageList(report);
      const ratingClass = report.rating === "注意" ? "warn" : "good";
      this.setData({
        report,
        imageList,
        summaryText: pickSummary(report),
        ratingClass
      });
    } catch (e) {
      wx.showToast({ title: "报告加载失败", icon: "none" });
    } finally {
      this.setData({ loading: false });
    }
  },
  goBack() { wx.navigateBack(); },
  toastMsg() {
    wx.showToast({ title: "请长按图片保存", icon: "none" });
  },
  goReportImage() {
    if (!this.data.reportId) return;
    wx.navigateTo({ url: `/pages/report-image/report-image?reportId=${this.data.reportId}` });
  },
  previewImage(e) {
    const current = e && e.currentTarget && e.currentTarget.dataset ? e.currentTarget.dataset.url : "";
    if (!current) return;
    wx.previewImage({
      current,
      urls: this.data.imageList || []
    });
  }
});