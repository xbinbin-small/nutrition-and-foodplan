import { NextRequest, NextResponse } from 'next/server';
import { parse } from 'cookie';
import { verifyToken } from '@/lib/auth';
import { listAssessments, saveAssessment } from '@/lib/assessments';

export const dynamic = 'force-dynamic';

interface SaveAssessmentBody {
  patientData?: Record<string, unknown>;
  reportText?: string;
  modelVersion?: string;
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

    const body = (await request.json()) as SaveAssessmentBody;

    if (!isRecord(body.patientData)) {
      return NextResponse.json({ error: 'patientData 格式无效' }, { status: 400 });
    }

    if (!body.reportText || !body.reportText.trim()) {
      return NextResponse.json({ error: 'reportText 不能为空' }, { status: 400 });
    }

    const record = await saveAssessment({
      userId: user.id,
      patientData: body.patientData,
      reportText: body.reportText.trim(),
      modelVersion: body.modelVersion,
    });

    return NextResponse.json({ success: true, assessment: record }, { status: 201 });
  } catch (error) {
    console.error('保存评估记录失败:', error);

    const message = error instanceof Error ? error.message : '保存失败，请稍后重试';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = getAuthUser(request);

    if (!user) {
      return NextResponse.json({ error: '未登录或登录已过期' }, { status: 401 });
    }

    const limitParam = request.nextUrl.searchParams.get('limit');
    const parsedLimit = limitParam ? Number(limitParam) : 20;
    const limit = Number.isFinite(parsedLimit) ? Math.min(100, Math.max(1, Math.floor(parsedLimit))) : 20;

    const assessments = await listAssessments(user.id, limit);

    return NextResponse.json({ success: true, assessments });
  } catch (error) {
    console.error('获取评估记录失败:', error);

    const message = error instanceof Error ? error.message : '查询失败，请稍后重试';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
