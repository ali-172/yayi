const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const UserInvitation = sequelize.define('UserInvitation', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  inviter_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '邀请者用户ID'
  },
  invitee_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
    comment: '被邀请者用户ID（一个用户只能被邀请一次）'
  }
}, {
  tableName: 'user_invitations',
  comment: '用户邀请关系表',
  underscored: true
});

module.exports = UserInvitation;
