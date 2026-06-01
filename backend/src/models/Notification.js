const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Notification = sequelize.define(
  "Notification",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
      comment: "通知标题"
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
      comment: "通知内容"
    },
    type: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: "system",
      comment: "通知类型"
    },
    is_read: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      comment: "是否已读"
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: "接收用户ID"
    },
    link: {
      type: DataTypes.STRING(500),
      allowNull: true,
      comment: "跳转链接"
    },
    payload: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: "扩展数据"
    }
  },
  {
    tableName: "notifications",
    underscored: true,
    comment: "用户通知表"
  }
);

module.exports = Notification;
