import { getPool } from '@/lib/db';

export interface AssessmentRecord {
  id: string;
  reportText: string;
  patientData: Record<string, unknown>;
  diagnoses: string[];
  nrs2002Score: number | null;
  modelVersion: string | null;
  createdAt: string;
}

interface SaveAssessmentInput {
  userId: string;
  reportText: string;
  patientData: Record<string, unknown>;
  modelVersion?: string;
}

interface AssessmentRow {
  id: string;
  report_text: string;
  patient_data: Record<string, unknown>;
  diagnoses: string[] | null;
  nrs2002_score: number | null | string;
  model_version: string | null;
  created_at: Date | string;
}

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
}

function extractNrsScore(patientData: Record<string, unknown>): number | null {
  const raw = patientData.NRS2002_score;

  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return Math.max(0, Math.min(7, Math.round(raw)));
  }

  if (typeof raw === 'string' && raw.trim()) {
    const parsed = Number(raw);
    if (Number.isFinite(parsed)) {
      return Math.max(0, Math.min(7, Math.round(parsed)));
    }
  }

  return null;
}

export async function saveAssessment(input: SaveAssessmentInput): Promise<AssessmentRecord> {
  const pool = getPool();
  const diagnoses = toStringArray(input.patientData.diagnoses);
  const nrs2002Score = extractNrsScore(input.patientData);

  const query = `
    INSERT INTO assessments (user_id, patient_data, diagnoses, nrs2002_score, report_text, model_version)
    VALUES ($1, $2::jsonb, $3::text[], $4, $5, $6)
    RETURNING id, patient_data, diagnoses, nrs2002_score, report_text, model_version, created_at
  `;

  const values = [
    input.userId,
    JSON.stringify(input.patientData),
    diagnoses,
    nrs2002Score,
    input.reportText,
    input.modelVersion ?? null,
  ];

  const result = await pool.query<AssessmentRow>(query, values);
  const row = result.rows[0];

  return {
    id: row.id,
    patientData: row.patient_data,
    diagnoses: row.diagnoses ?? [],
    nrs2002Score: row.nrs2002_score === null ? null : Number(row.nrs2002_score),
    reportText: row.report_text,
    modelVersion: row.model_version,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

export async function listAssessments(userId: string, limit: number): Promise<AssessmentRecord[]> {
  const pool = getPool();

  const query = `
    SELECT id, patient_data, diagnoses, nrs2002_score, report_text, model_version, created_at
    FROM assessments
    WHERE user_id = $1
      AND is_deleted = FALSE
    ORDER BY created_at DESC
    LIMIT $2
  `;

  const result = await pool.query<AssessmentRow>(query, [userId, limit]);

  return result.rows.map((row: AssessmentRow) => ({
    id: row.id,
    patientData: row.patient_data,
    diagnoses: row.diagnoses ?? [],
    nrs2002Score: row.nrs2002_score === null ? null : Number(row.nrs2002_score),
    reportText: row.report_text,
    modelVersion: row.model_version,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  }));
}
