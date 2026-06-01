const app = getApp();
const { fetchCozeConfig } = require("../../api/coze");
const { streamChat } = require("../../utils/cozeStreamApi");

Page({
  data: {
    navBarHeight: 0,
    aiStarted: false,
    msgs: [],
    inputValue: '',
    scrollIntoView: '',
    isLoading: false,
    isConnected: false
  },
  onLoad() {
    this.setData({
      navBarHeight: app.globalData.navBarHeight || 88
    });
    this.cozeConfig = null;
    this.conversationId = "";
    this.cancelStreamRequest = null;
    this.initCozeConfig();
  },
  onUnload() {
    if (this.cancelStreamRequest) {
      this.cancelStreamRequest();
      this.cancelStreamRequest = null;
    }
  },
  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 2 });
    }
  },
  async initCozeConfig() {
    try {
      this.cozeConfig = await fetchCozeConfig("ai-service");
      this.setData({ isConnected: true });
    } catch (error) {
      this.setData({ isConnected: false });
      wx.showToast({ title: "AI 服务连接失败", icon: "none" });
    }
  },
  aiAsk(e) {
    if (this.data.isLoading) return;

    const q = e.currentTarget.dataset.q || this.data.inputValue.trim();
    if (!q) return;

    if (!this.data.aiStarted) {
      this.setData({ aiStarted: true });
    }

    const newMsgs = [...this.data.msgs, { id: this.generateId(), type: 'user', content: q }];
    this.setData({ msgs: newMsgs, inputValue: '' });
    this.scrollToBottom();
    this.sendToCoze(q);
  },
  async sendToCoze(question) {
    if (!this.cozeConfig) {
      await this.initCozeConfig();
      if (!this.cozeConfig) {
        const failedMsgs = [...this.data.msgs, { id: this.generateId(), type: "bot", content: "抱歉，AI 服务暂时不可用，请稍后再试。" }];
        this.setData({ msgs: failedMsgs, isLoading: false });
        this.scrollToBottom();
        return;
      }
    }

    const aiMsgId = this.generateId();
    const botTypingMsg = { id: aiMsgId, type: "bot", content: "", typing: true };
    this.setData({ msgs: [...this.data.msgs, botTypingMsg], isLoading: true });
    this.scrollToBottom();

    const userInfo = wx.getStorageSync("userInfo") || {};
    const userId = userInfo.id || userInfo.openid || `wx_${Date.now()}`;

    this.cancelStreamRequest = streamChat({
      cozeConfig: this.cozeConfig,
      message: question,
      userId,
      conversationId: this.conversationId,
      onMessage: (delta) => {
        const msgs = this.data.msgs.map((msg) => {
          if (msg.id !== aiMsgId) return msg;
          return {
            ...msg,
            typing: false,
            content: `${msg.content || ""}${delta || ""}`
          };
        });
        this.setData({ msgs });
        this.scrollToBottom();
      },
      onComplete: (fullContent, chatInfo) => {
        if (chatInfo && chatInfo.conversation_id) {
          this.conversationId = chatInfo.conversation_id;
        }

        const msgs = this.data.msgs.map((msg) => {
          if (msg.id !== aiMsgId) return msg;
          return {
            ...msg,
            typing: false,
            content: (fullContent || msg.content || "抱歉，本次未获取到回复。").trim()
          };
        });

        this.setData({ msgs, isLoading: false });
        this.cancelStreamRequest = null;
        this.scrollToBottom();
      },
      onError: () => {
        const msgs = this.data.msgs.map((msg) => {
          if (msg.id !== aiMsgId) return msg;
          return {
            ...msg,
            typing: false,
            content: msg.content || "抱歉，网络开小差了，请稍后再试。"
          };
        });
        this.setData({ msgs, isLoading: false, isConnected: false });
        this.cancelStreamRequest = null;
        this.scrollToBottom();
      }
    });
  },
  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  },
  inputChange(e) {
    this.setData({ inputValue: e.detail.value });
  },
  scrollToBottom() {
    setTimeout(() => {
      this.setData({ scrollIntoView: 'msg-bottom' });
    }, 100);
  }
});