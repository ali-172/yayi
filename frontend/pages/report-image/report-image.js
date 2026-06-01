const app = getApp();
const { getReportDetail } = require("../../api/report");
const { normalizeImageList: normalizeRemoteImageList } = require("../../utils/image");

function normalizeImageList(report) {
  const value = report && report.report_images;
  return normalizeRemoteImageList(value);
}

Page({
  data: {
    navBarHeight: 0,
    reportId: "",
    loading: true,
    imageList: [],
    examinationDate: "",
    rating: ""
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
      this.setData({
        imageList: normalizeImageList(report),
        examinationDate: report.examination_date || "",
        rating: report.rating || ""
      });
    } catch (e) {
      wx.showToast({ title: "加载失败", icon: "none" });
    } finally {
      this.setData({ loading: false });
    }
  },
  previewImage(e) {
    const current = e && e.currentTarget && e.currentTarget.dataset ? e.currentTarget.dataset.url : "";
    if (!current) return;
    wx.previewImage({
      current,
      urls: this.data.imageList || []
    });
  },
  goBack() { wx.navigateBack(); }
});