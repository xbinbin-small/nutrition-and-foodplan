/**
 * 获取当前用户信息API端点
 * GET /api/auth/me
 */

import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { parse } from 'cookie';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    // 从Cookie中获取令牌
    const cookieHeader = request.headers.get('cookie');
    const cookies = cookieHeader ? parse(cookieHeader) : {};
    const token = cookies['auth-token'];

    if (!token) {
      return NextResponse.json(
        { error: '未登录' },
        { status: 401 }
      );
    }

    // 验证令牌
    const user = verifyToken(token);

    if (!user) {
      return NextResponse.json(
        { error: '令牌无效或已过期' },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      user,
    });
  } catch (error) {
    console.error('验证用户错误:', error);
    return NextResponse.json(
      { error: '验证失败' },
      { status: 500 }
    );
  }
}
