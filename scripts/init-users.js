/**
 * 初始化用户脚本
 * 创建默认的管理员和普通用户
 */

const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

async function initUsers() {
  const usersFilePath = path.join(__dirname, '..', 'data', 'users.json');
  fs.mkdirSync(path.dirname(usersFilePath), { recursive: true });

  // 检查用户文件是否已有用户
  let users = [];
  try {
    const content = fs.readFileSync(usersFilePath, 'utf-8');
    users = JSON.parse(content);
    if (users.length > 0) {
      console.log('用户已存在，跳过初始化');
      console.log(`当前用户数: ${users.length}`);
      return;
    }
  } catch (error) {
    // 文件不存在或为空，继续初始化
  }

  // 创建默认用户
  const defaultUsers = [
    {
      id: '1',
      username: 'admin',
      password: 'admin123',  // 将被哈希
      role: 'admin',
      name: '系统管理员',
      email: 'admin@cna.com',
      createdAt: new Date().toISOString()
    },
    {
      id: '2',
      username: 'doctor',
      password: 'doctor123',  // 将被哈希
      role: 'user',
      name: '医生用户',
      email: 'doctor@cna.com',
      createdAt: new Date().toISOString()
    }
  ];

  // 哈希密码
  for (const user of defaultUsers) {
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(user.password, salt);
  }

  // 保存到文件
  fs.writeFileSync(usersFilePath, JSON.stringify(defaultUsers, null, 2));

  console.log('✅ 用户初始化完成！');
  console.log('\n默认用户账号：');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('管理员账号:');
  console.log('  用户名: admin');
  console.log('  密码: admin123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('普通用户账号:');
  console.log('  用户名: doctor');
  console.log('  密码: doctor123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('\n⚠️  请在生产环境中修改这些默认密码！');
}

initUsers().catch(console.error);
