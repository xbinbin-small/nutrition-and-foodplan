/**
 * 认证工具类
 * 处理JWT令牌生成、验证和用户管理
 */

import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';

// JWT密钥（生产环境应从环境变量读取）
const JWT_SECRET = process.env.JWT_SECRET || 'cna-nutrition-assessment-secret-key-2025';
const JWT_EXPIRES_IN = '7d'; // 7天有效期

export interface User {
  id: string;
  username: string;
  password: string;
  role: 'admin' | 'user';
  name: string;
  email: string;
  createdAt: string;
}

export interface UserPayload {
  id: string;
  username: string;
  role: 'admin' | 'user';
  name: string;
  email: string;
}

/**
 * 获取用户文件路径
 */
function getUsersFilePath(): string {
  return path.join(process.cwd(), 'data', 'users.json');
}

/**
 * 返回内置默认用户（首次启动自动写入）
 */
function getDefaultUsers(): User[] {
  const now = new Date().toISOString();

  return [
    {
      id: '1',
      username: 'admin',
      password: bcrypt.hashSync('admin123', 10),
      role: 'admin',
      name: '系统管理员',
      email: 'admin@cna.com',
      createdAt: now,
    },
    {
      id: '2',
      username: 'doctor',
      password: bcrypt.hashSync('doctor123', 10),
      role: 'user',
      name: '医生用户',
      email: 'doctor@cna.com',
      createdAt: now,
    },
  ];
}

/**
 * 确保用户文件存在（避免部署后因缺少文件导致无法登录）
 */
function ensureUsersFile(filePath: string): void {
  if (fs.existsSync(filePath)) {
    return;
  }

  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(getDefaultUsers(), null, 2), 'utf-8');
}

/**
 * 读取所有用户
 */
export function getUsers(): User[] {
  try {
    const filePath = getUsersFilePath();
    ensureUsersFile(filePath);
    const content = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    console.error('读取用户文件失败:', error);
    return [];
  }
}

/**
 * 根据用户名查找用户
 */
export function findUserByUsername(username: string): User | null {
  const users = getUsers();
  return users.find(u => u.username === username) || null;
}

/**
 * 验证用户密码
 */
export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

/**
 * 生成JWT令牌
 */
export function generateToken(user: UserPayload | User): string {
  const payload: UserPayload = {
    id: user.id,
    username: user.username,
    role: user.role,
    name: user.name,
    email: user.email,
  };

  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

/**
 * 验证JWT令牌
 */
export function verifyToken(token: string): UserPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as UserPayload;
    return decoded;
  } catch (error) {
    console.error('令牌验证失败:', error);
    return null;
  }
}

/**
 * 从请求头中提取令牌
 */
export function extractTokenFromHeader(authHeader: string | null): string | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.substring(7);
}

/**
 * 验证用户凭据并返回用户信息（不包含密码）
 */
export async function authenticateUser(username: string, password: string): Promise<UserPayload | null> {
  const user = findUserByUsername(username);

  if (!user) {
    return null;
  }

  const isValidPassword = await verifyPassword(password, user.password);

  if (!isValidPassword) {
    return null;
  }

  // 返回不包含密码的用户信息
  return {
    id: user.id,
    username: user.username,
    role: user.role,
    name: user.name,
    email: user.email,
  };
}
