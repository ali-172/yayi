const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PointTransaction = sequelize.define('PointTransaction', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '用户ID'
  },
  type: {
    type: DataTypes.ENUM('earn', 'spend'),
    allowNull: false,
    comment: '类型：earn-获得, spend-消费'
  },
  amount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '积分数量'
  },
  source: {
    type: DataTypes.ENUM('self_purchase', 'share_reward', 'admin_adjust'),
    allowNull: false,
    comment: '来源：self_purchase-自购, share_reward-分享返利, admin_adjust-管理员调整'
  },
  appointment_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: '关联预约ID'
  },
  related_user_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: '关联用户ID（分享者或被分享者）'
  },
  description: {
    type: DataTypes.STRING(255),
    allowNull: true,
    comment: '描述'
  },
  balance_after: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '变动后余额'
  }
}, {
  tableName: 'point_transactions',
  comment: '积分流水表',
  underscored: true
});

module.exports = PointTransaction;
