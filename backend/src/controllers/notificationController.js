const { Notification } = require("../models");

exports.getList = async (req, res) => {
  try {
    const { page = 1, pageSize = 20 } = req.query;
    const limit = parseInt(pageSize, 10);
    const offset = (parseInt(page, 10) - 1) * limit;

    const where = { user_id: req.user.id };
    const { count, rows } = await Notification.findAndCountAll({
      where,
      order: [["created_at", "DESC"]],
      limit,
      offset
    });

    res.json({
      success: true,
      data: {
        list: rows,
        total: count,
        page: parseInt(page, 10),
        pageSize: limit
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "获取通知列表失败",
      error: error.message
    });
  }
};

exports.getUnreadCount = async (req, res) => {
  try {
    const count = await Notification.count({
      where: { user_id: req.user.id, is_read: false }
    });
    res.json({
      success: true,
      data: { count }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "获取未读数量失败",
      error: error.message
    });
  }
};

exports.markRead = async (req, res) => {
  try {
    const notification = await Notification.findOne({
      where: { id: req.params.id, user_id: req.user.id }
    });
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "通知不存在"
      });
    }

    await notification.update({ is_read: true });
    res.json({
      success: true,
      message: "通知已标记已读",
      data: notification
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "标记已读失败",
      error: error.message
    });
  }
};

exports.markAllRead = async (req, res) => {
  try {
    await Notification.update(
      { is_read: true },
      { where: { user_id: req.user.id, is_read: false } }
    );
    res.json({
      success: true,
      message: "全部通知已标记已读"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "全部标记已读失败",
      error: error.message
    });
  }
};

exports.create = async (req, res) => {
  try {
    const { title, content, type, user_id, link, payload } = req.body;
    if (!title || !content || !user_id) {
      return res.status(400).json({
        success: false,
        message: "title、content、user_id 为必填项"
      });
    }

    const notification = await Notification.create({
      title,
      content,
      type: type || "system",
      user_id,
      link: link || null,
      payload: payload || null
    });
    res.status(201).json({
      success: true,
      message: "通知创建成功",
      data: notification
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "创建通知失败",
      error: error.message
    });
  }
};
