const app = getApp();
const { getMemberInfo } = require("../../api/member");
const { getPointBalance, getPointTransactions } = require("../../api/point");

Page({
  data: {
    navBarHeight: 0,
    currentCardIdx: 0,
    filterType: '全部',
    memberInfo: null,
    pointInfo: null,
    transactions: []
  },
  async onLoad() {
    this.setData({ navBarHeight: app.globalData.navBarHeight || 88 });
    await this.loadPointsData();
  },
  async loadPointsData() {
    try {
      const [memberInfo, pointInfo, txData] = await Promise.all([
        getMemberInfo(),
        getPointBalance(),
        getPointTransactions({ pageSize: 50 })
      ]);
      this.setData({
        memberInfo,
        pointInfo,
        transactions: (txData.list || []).map((item) => {
          const amountNum = Number(item.amount || 0);
          const direction = (item.type === "earn" || item.type === "income" || amountNum >= 0)
            ? "income"
            : "expense";
          return {
            ...item,
            _direction: direction,
            _amount: Math.abs(amountNum)
          };
        })
      });
    } catch (e) {
      wx.showToast({ title: "积分数据加载失败", icon: "none" });
    }
  },
  goBack() { wx.navigateBack(); },
  cardChange(e) { this.setData({ currentCardIdx: e.detail.current }); },
  setFilter(e) { this.setData({ filterType: e.currentTarget.dataset.type }); }
});