/**
 * 登录API端点
 * POST /api/auth/login
 */

import { NextRequest, NextResponse } from 'next/server';
import { authenticateUser, generateToken, findUserByUsername } from '@/lib/auth';
import { serialize } from 'cookie';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, password } = body;

    // 验证输入
    if (!username || !password) {
      return NextResponse.json(
        { error: '用户名和密码不能为空' },
        { status: 400 }
      );
    }

    // 验证用户凭据
    const user = await authenticateUser(username, password);

    if (!user) {
      return NextResponse.json(
        { error: '用户名或密码错误' },
        { status: 401 }
      );
    }

    // 生成JWT令牌
    const fullUser = findUserByUsername(username);
    if (!fullUser) {
      return NextResponse.json(
        { error: '用户不存在' },
        { status: 401 }
      );
    }

    const token = generateToken(fullUser);

    // 设置Cookie（HttpOnly, Secure in production）
    const cookie = serialize('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7天
      path: '/',
    });

    // 返回用户信息和令牌
    const response = NextResponse.json({
      success: true,
      user,
      token,
      message: '登录成功',
    });

    response.headers.set('Set-Cookie', cookie);

    return response;
  } catch (error) {
    console.error('登录错误:', error);
    return NextResponse.json(
      { error: '登录失败，请稍后重试' },
      { status: 500 }
    );
  }
}
