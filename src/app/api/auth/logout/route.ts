/**
 * 登出API端点
 * POST /api/auth/logout
 */

import { NextResponse } from 'next/server';
import { serialize } from 'cookie';

export async function POST() {
  // 清除认证Cookie
  const cookie = serialize('auth-token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 0, // 立即过期
    path: '/',
  });

  const response = NextResponse.json({
    success: true,
    message: '登出成功',
  });

  response.headers.set('Set-Cookie', cookie);

  return response;
}
