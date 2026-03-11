import { NextRequest, NextResponse } from 'next/server';
import { parse } from 'cookie';
import { verifyToken } from '@/lib/auth';
import { generatePatientMaterialPack } from '@/lib/materials';

export const dynamic = 'force-dynamic';

interface MaterialPreviewBody {
  patientData?: Record<string, unknown>;
  reportText?: string;
}

function getAuthUser(request: NextRequest) {
  const cookieHeader = request.headers.get('cookie');
  const cookies = cookieHeader ? parse(cookieHeader) : {};
  const token = cookies['auth-token'];

  if (!token) {
    return null;
  }

  return verifyToken(token);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export async function POST(request: NextRequest) {
  try {
    const user = getAuthUser(request);

    if (!user) {
      return NextResponse.json({ error: '未登录或登录已过期' }, { status: 401 });
    }

    const body = (await request.json()) as MaterialPreviewBody;

    if (!isRecord(body.patientData)) {
      return NextResponse.json({ error: 'patientData 格式无效' }, { status: 400 });
    }

    if (!body.reportText || !body.reportText.trim()) {
      return NextResponse.json({ error: 'reportText 不能为空' }, { status: 400 });
    }

    const materials = generatePatientMaterialPack(body.patientData, body.reportText.trim());

    return NextResponse.json({ success: true, materials });
  } catch (error) {
    console.error('生成患者材料包失败:', error);
    const message = error instanceof Error ? error.message : '生成失败，请稍后重试';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
