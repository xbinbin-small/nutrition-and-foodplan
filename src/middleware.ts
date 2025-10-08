/**
 * Next.js 中间件
 * 用于保护需要认证的路由（简化版本，兼容Edge Runtime）
 */

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// 需要保护的路由路径
const protectedPaths = [
  '/',
  '/assessment',
  '/api/assessment',
  '/api/process-text',
];

// 公开路径（不需要认证）
const publicPaths = ['/login', '/api/auth/login', '/api/auth/logout'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 如果是公开路径，直接放行
  if (publicPaths.some(path => pathname.startsWith(path))) {
    return NextResponse.next();
  }

  // 检查是否是受保护的路径
  const isProtectedPath = protectedPaths.some(path => {
    if (path === '/') {
      return pathname === '/';
    }
    return pathname.startsWith(path);
  });

  if (!isProtectedPath) {
    return NextResponse.next();
  }

  // 从Cookie中获取令牌
  const token = request.cookies.get('auth-token')?.value;

  if (!token) {
    // 未登录，重定向到登录页
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 令牌存在，允许访问（具体验证在API路由或页面组件中进行）
  return NextResponse.next();
}

// 配置中间件匹配的路径
export const config = {
  matcher: [
    /*
     * 匹配所有路径，除了：
     * - _next/static (静态文件)
     * - _next/image (图片优化文件)
     * - favicon.ico (网站图标)
     * - public文件夹中的文件
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\..*|public/).*)',
  ],
};
