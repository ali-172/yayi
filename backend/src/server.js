require('dotenv').config();
const app = require('./app');
const { sequelize, User } = require('./models');
const { hashPassword } = require('./utils/hash');
const config = require('./config/config');

const PORT = config.port;

/**
 * 初始化数据库
 */
async function initDatabase() {
  try {
    // 测试数据库连接
    await sequelize.authenticate();
    console.log('数据库连接成功');
    
    // 同步数据库表结构（不删除已有数据）
    await sequelize.sync({ alter: false });
    console.log('数据库表结构同步完成');
    
    // 创建默认管理员账号
    await createDefaultAdmin();
    
  } catch (error) {
    console.error('数据库初始化失败:', error);
    throw error;
  }
}

/**
 * 创建默认管理员账号
 */
async function createDefaultAdmin() {
  try {
    const adminUsername = 'admin';
    
    // 检查管理员账号是否已存在
    const existingAdmin = await User.findOne({
      where: { username: adminUsername }
    });
    
    if (!existingAdmin) {
      const hashedPassword = await hashPassword('admin123');
      
      await User.create({
        username: adminUsername,
        password: hashedPassword,
        role: 'admin',
        store_id: null
      });
      
      console.log('默认管理员账号创建成功');
      console.log('用户名: admin');
      console.log('密码: admin123');
      console.log('请及时修改默认密码！');
    } else {
      console.log('管理员账号已存在');
    }
  } catch (error) {
    console.error('创建默认管理员账号失败:', error);
  }
}

/**
 * 启动服务器
 */
async function startServer() {
  try {
    // 初始化数据库
    await initDatabase();
    
    // 启动HTTP服务器
    app.listen(PORT, () => {
      console.log('=================================');
      console.log(`医师预约系统后端服务已启动`);
      console.log(`环境: ${config.env}`);
      console.log(`端口: ${PORT}`);
      console.log(`时间: ${new Date().toLocaleString('zh-CN')}`);
      console.log('=================================');
    });
  } catch (error) {
    console.error('服务器启动失败:', error);
    process.exit(1);
  }
}

// 处理未捕获的异常
process.on('uncaughtException', (error) => {
  console.error('未捕获的异常:', error);
  process.exit(1);
});

// 处理未处理的Promise拒绝
process.on('unhandledRejection', (reason, promise) => {
  console.error('未处理的Promise拒绝:', reason);
  process.exit(1);
});

// 优雅关闭
process.on('SIGTERM', async () => {
  console.log('收到SIGTERM信号，正在关闭服务器...');
  await sequelize.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('收到SIGINT信号，正在关闭服务器...');
  await sequelize.close();
  process.exit(0);
});

// 启动服务器
startServer();

