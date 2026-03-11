export interface MaterialSection {
  id:
    | 'outpatient_note'
    | 'assessment_summary'
    | 'diet_plan'
    | 'shopping_list'
    | 'daily_checkin'
    | 'followup_plan';
  title: string;
  lines: string[];
}

export interface PatientMaterialPack {
  patientName: string;
  generatedAt: string;
  sections: MaterialSection[];
}

function asRecord(value: unknown): Record<string, unknown> {
  if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }

  return {};
}

function asString(value: unknown, fallback = '未提供'): string {
  if (typeof value !== 'string') {
    return fallback;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

function asNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === 'string' && value.trim()) {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  return null;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
}

function getLabValue(labs: unknown, labName: string): number | null {
  if (!Array.isArray(labs)) {
    return null;
  }

  const target = labs.find((item) => {
    if (typeof item !== 'object' || item === null) {
      return false;
    }

    const name = (item as Record<string, unknown>).name;
    return typeof name === 'string' && name.includes(labName);
  });

  if (!target || typeof target !== 'object') {
    return null;
  }

  return asNumber((target as Record<string, unknown>).value);
}

function riskLevelFromNrs(nrs: number | null): string {
  if (nrs === null) {
    return '待补充评估';
  }

  if (nrs >= 5) {
    return '高风险';
  }

  if (nrs >= 3) {
    return '中风险';
  }

  return '低风险';
}

function formatRange(min: number, max: number): string {
  return `${Math.round(min)}-${Math.round(max)}`;
}

export function generatePatientMaterialPack(
  patientData: Record<string, unknown>,
  reportText: string
): PatientMaterialPack {
  const patientInfo = asRecord(patientData.patient_info);
  const dietaryInfo = asRecord(patientData.dietary_info);
  const labResults = asRecord(patientData.lab_results);
  const biochemistry = labResults.biochemistry;

  const patientName = asString(patientInfo.name, '患者');
  const age = asNumber(patientInfo.age);
  const gender = asString(patientInfo.gender, '未提供');
  const weightKg = asNumber(patientInfo.weight_kg) ?? 60;
  const heightCm = asNumber(patientInfo.height_cm);
  const bmi = asNumber(patientInfo.bmi);
  const diagnoses = asStringArray(patientData.diagnoses);
  const intakePercentage = asNumber(dietaryInfo.intake_percentage);
  const restrictions = asStringArray(dietaryInfo.dietary_restrictions);
  const nrs2002 = asNumber(patientData.NRS2002_score);
  const chiefComplaint = asString(patientData.chief_complaint, '未提供');
  const presentIllness = asString(patientData.present_illness, '未提供');
  const albumin = getLabValue(biochemistry, '白蛋白');
  const preAlbumin = getLabValue(biochemistry, '前白蛋白');

  const kcalMin = weightKg * 25;
  const kcalMax = weightKg * 30;
  const proteinMin = weightKg * 1.2;
  const proteinMax = weightKg * 1.5;

  const riskLevel = riskLevelFromNrs(nrs2002);
  const primaryDiagnosis = diagnoses.length > 0 ? diagnoses.join('、') : '未提供';

  const reportSnippet = reportText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 3)
    .join('；');

  const sections: MaterialSection[] = [
    {
      id: 'outpatient_note',
      title: '门诊病历摘要（患者版）',
      lines: [
        `姓名：${patientName}，性别：${gender}，年龄：${age ?? '未提供'}岁。`,
        `本次主要诊断：${primaryDiagnosis}。`,
        `主诉：${chiefComplaint}。`,
        `病情摘要：${presentIllness}。`,
        `当前体重：${weightKg}kg，身高：${heightCm ?? '未提供'}cm，BMI：${bmi ?? '未提供'}。`,
      ],
    },
    {
      id: 'assessment_summary',
      title: '营养评估结论（患者沟通版）',
      lines: [
        `营养风险等级：${riskLevel}${nrs2002 !== null ? `（NRS2002=${nrs2002}）` : ''}。`,
        `关键指标：白蛋白 ${albumin ?? '未提供'} g/L，前白蛋白 ${preAlbumin ?? '未提供'} mg/L。`,
        intakePercentage !== null
          ? `近1周进食量约为需求的 ${intakePercentage}% ，建议尽快提升至 80% 以上。`
          : '近1周进食量未完整记录，建议开始每日记录摄入比例。',
        reportSnippet ? `本次评估要点：${reportSnippet}。` : '本次评估要点：请结合医生报告执行。',
      ],
    },
    {
      id: 'diet_plan',
      title: '7天饮食计划（执行版）',
      lines: [
        `每日能量目标：${formatRange(kcalMin, kcalMax)} kcal。`,
        `每日蛋白目标：${formatRange(proteinMin, proteinMax)} g。`,
        '早餐：主食 + 鸡蛋/奶制品 + 少量坚果。',
        '午餐：优质蛋白（鱼/禽/瘦肉）+ 软烂主食 + 熟蔬菜。',
        '晚餐：与午餐结构相同，避免高油辛辣。',
        '加餐：上午/下午/睡前各1次高蛋白加餐（酸奶、配方营养品、豆制品）。',
        restrictions.length > 0
          ? `个体化限制：${restrictions.join('、')}。`
          : '个体化限制：如无特殊医嘱，采用均衡高蛋白饮食。',
      ],
    },
    {
      id: 'shopping_list',
      title: '备餐与采购清单（1周）',
      lines: [
        '蛋白类：鸡蛋14-21枚、鱼/禽/瘦肉2-3kg、无糖酸奶7-14杯、豆腐/豆浆。',
        '主食类：米面、燕麦、土豆/红薯，优先软烂易消化。',
        '蔬果类：深色蔬菜与低糖水果，每天至少各1-2份。',
        '加餐类：营养补充剂或医嘱配方、坚果小包装。',
        '备餐要点：少量多餐、先蛋白后主食、每餐记录完成度。',
      ],
    },
    {
      id: 'daily_checkin',
      title: '14天打卡表（复诊带回）',
      lines: [
        '每日记录项目：体重、食欲评分（0-10）、进食完成度（%）、胃肠症状。',
        '合并糖尿病患者：记录空腹血糖和餐后2小时血糖。',
        '若连续2天进食完成度 < 60%，需提前联系门诊。',
        '若体重1周下降 > 1kg，需提前复诊。',
      ],
    },
    {
      id: 'followup_plan',
      title: '复诊计划与复查项目',
      lines: [
        '建议复诊时间：1-2周后。',
        '复查项目：体重变化、白蛋白/前白蛋白、CRP、血常规。',
        '复诊目标：进食完成度 ≥ 80%，体重停止下降，症状改善。',
        '请携带：本打卡表、近期化验单、实际饮食记录。',
      ],
    },
  ];

  return {
    patientName,
    generatedAt: new Date().toISOString(),
    sections,
  };
}
