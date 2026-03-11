import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

/**
 * 健康检查端点
 * 用于Render等平台的健康监控
 */
export async function GET() {
  try {
    const usersPath = path.join(process.cwd(), 'data', 'users.json');
    const usersReady = fs.existsSync(usersPath);

    const health = {
      status: usersReady ? 'healthy' : 'degraded',
      timestamp: new Date().toISOString(),
      runtime: {
        nodeVersion: process.version,
        platform: process.platform,
      },
      storage: {
        usersFile: usersPath,
        usersReady,
      },
    };

    return NextResponse.json(health, { status: usersReady ? 200 : 206 });
  } catch (error) {
    return NextResponse.json(
      {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 503 }
    );
  }
}
