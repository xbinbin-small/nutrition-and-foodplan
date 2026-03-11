'use client';

import React, { useState } from 'react';

interface LabItem {
  name: string;
  value: string;
  unit: string;
  interpretation: string;
}

interface StructuredFormData {
  patientInfo: {
    name: string;
    gender: string;
    age: string;
    height: string;
    weight: string;
    usualWeight: string;
    weightLossDuration: string;
  };
  chiefComplaint: string;
  presentIllness: string;
  pastHistory: string;
  physicalExam: {
    temperature: string;
    bloodPressure: string;
    pulse: string;
    respiration: string;
    general: string;
    abdomen: string;
  };
  dietaryInfo: {
    intakePercentage: string;
    dietaryRestrictions: string;
    swallowingDifficulty: string;
  };
  bloodRoutine: LabItem[];
  biochemistry: LabItem[];
  nrs2002Score: string;
  diagnosis: string[];
}

interface StructuredTextFormProps {
  onJsonGenerated: (jsonData: object) => void;
}

const StructuredTextForm: React.FC<StructuredTextFormProps> = ({ onJsonGenerated }) => {
  const [formData, setFormData] = useState<StructuredFormData>({
    patientInfo: {
      name: '',
      gender: '男',
      age: '',
      height: '',
      weight: '',
      usualWeight: '',
      weightLossDuration: ''
    },
    chiefComplaint: '',
    presentIllness: '',
    pastHistory: '',
    physicalExam: {
      temperature: '',
      bloodPressure: '',
      pulse: '',
      respiration: '',
      general: '',
      abdomen: ''
    },
    dietaryInfo: {
      intakePercentage: '',
      dietaryRestrictions: '',
      swallowingDifficulty: ''
    },
    bloodRoutine: [
      { name: '白细胞计数', value: '', unit: '×10^9/L', interpretation: '正常' },
      { name: '红细胞计数', value: '', unit: '×10^12/L', interpretation: '正常' },
      { name: '血红蛋白', value: '', unit: 'g/L', interpretation: '正常' },
      { name: '血小板计数', value: '', unit: '×10^9/L', interpretation: '正常' },
      { name: '淋巴细胞计数', value: '', unit: '×10^9/L', interpretation: '正常' }
    ],
    biochemistry: [
      { name: '白蛋白', value: '', unit: 'g/L', interpretation: '正常' },
      { name: '前白蛋白', value: '', unit: 'mg/L', interpretation: '正常' },
      { name: '总蛋白', value: '', unit: 'g/L', interpretation: '正常' },
      { name: 'C反应蛋白', value: '', unit: 'mg/L', interpretation: '正常' },
      { name: '血糖', value: '', unit: 'mmol/L', interpretation: '正常' },
      { name: '总胆固醇', value: '', unit: 'mmol/L', interpretation: '正常' },
      { name: '甘油三酯', value: '', unit: 'mmol/L', interpretation: '正常' },
      { name: '钠', value: '', unit: 'mmol/L', interpretation: '正常' },
      { name: '钾', value: '', unit: 'mmol/L', interpretation: '正常' }
    ],
    nrs2002Score: '',
    diagnosis: ['']
  });

  // 将表单数据转换为结构化 JSON
  const formatToJson = (): object => {
    const {
      patientInfo,
      chiefComplaint,
      presentIllness,
      pastHistory,
      physicalExam,
      dietaryInfo,
      bloodRoutine,
      biochemistry,
      nrs2002Score,
      diagnosis
    } = formData;

    const parseNumber = (value: string): number | undefined => {
      if (!value.trim()) {
        return undefined;
      }
      const parsed = Number(value);
      return Number.isFinite(parsed) ? parsed : undefined;
    };

    // 计算BMI
    const height = parseNumber(patientInfo.height);
    const weight = parseNumber(patientInfo.weight);
    const bmi = height && weight ? parseFloat((weight / Math.pow(height / 100, 2)).toFixed(1)) : null;

    // 构建符合 Skill 输入格式的 JSON
    const jsonData: Record<string, unknown> = {
      patient_info: {
        name: patientInfo.name || undefined,
        gender: patientInfo.gender,
        age: parseNumber(patientInfo.age),
        height_cm: height,
        weight_kg: weight,
        bmi: bmi,
        usual_weight_kg: parseNumber(patientInfo.usualWeight),
        weight_loss_duration_months: parseNumber(patientInfo.weightLossDuration)
      },
      diagnoses: diagnosis.filter(d => d.trim()),
      chief_complaint: chiefComplaint || undefined,
      present_illness: presentIllness || undefined,
      past_history: pastHistory || undefined,
      physical_exam: {
        temperature: parseNumber(physicalExam.temperature),
        blood_pressure: physicalExam.bloodPressure || undefined,
        pulse: parseNumber(physicalExam.pulse),
        respiration: parseNumber(physicalExam.respiration),
        general: physicalExam.general || undefined,
        abdomen: physicalExam.abdomen || undefined
      },
      dietary_info: {
        intake_percentage: parseNumber(dietaryInfo.intakePercentage),
        dietary_restrictions: dietaryInfo.dietaryRestrictions
          ? dietaryInfo.dietaryRestrictions.split(/[，,]/).map(item => item.trim()).filter(Boolean)
          : undefined,
        swallowing_difficulty:
          dietaryInfo.swallowingDifficulty === ''
            ? undefined
            : dietaryInfo.swallowingDifficulty === 'yes'
      },
      lab_results: {
        biochemistry: biochemistry
          .filter(item => item.value)
          .map(item => ({
            name: item.name,
            value: parseNumber(item.value),
            unit: item.unit,
            interpretation: item.interpretation !== '正常' ? item.interpretation : undefined
          }))
          .filter(item => item.value !== undefined),
        complete_blood_count: bloodRoutine
          .filter(item => item.value)
          .map(item => ({
            name: item.name,
            value: parseNumber(item.value),
            unit: item.unit,
            interpretation: item.interpretation !== '正常' ? item.interpretation : undefined
          }))
          .filter(item => item.value !== undefined)
      },
      NRS2002_score: parseNumber(nrs2002Score)
    };

    // 移除 undefined 值
    const cleanObject = (obj: Record<string, unknown>): Record<string, unknown> => {
      const cleaned: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(obj)) {
        if (value !== undefined && value !== null) {
          if (typeof value === 'object' && !Array.isArray(value)) {
            const cleanedNested = cleanObject(value as Record<string, unknown>);
            if (Object.keys(cleanedNested).length > 0) {
              cleaned[key] = cleanedNested;
            }
          } else if (Array.isArray(value) && value.length > 0) {
            cleaned[key] = value;
          } else if (!Array.isArray(value)) {
            cleaned[key] = value;
          }
        }
      }
      return cleaned;
    };

    return cleanObject(jsonData);
  };

  const handleGenerateJson = (e: React.FormEvent) => {
    e.preventDefault();
    const jsonData = formatToJson();
    onJsonGenerated(jsonData);
  };

  const updatePatientInfo = (field: keyof typeof formData.patientInfo, value: string) => {
    setFormData(prev => ({
      ...prev,
      patientInfo: { ...prev.patientInfo, [field]: value }
    }));
  };

  const updatePhysicalExam = (field: keyof typeof formData.physicalExam, value: string) => {
    setFormData(prev => ({
      ...prev,
      physicalExam: { ...prev.physicalExam, [field]: value }
    }));
  };

  const updateDietaryInfo = (field: keyof typeof formData.dietaryInfo, value: string) => {
    setFormData(prev => ({
      ...prev,
      dietaryInfo: { ...prev.dietaryInfo, [field]: value }
    }));
  };

  const updateLabItem = (category: 'bloodRoutine' | 'biochemistry', index: number, field: keyof LabItem, value: string) => {
    setFormData(prev => ({
      ...prev,
      [category]: prev[category].map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const updateDiagnosis = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      diagnosis: prev.diagnosis.map((d, i) => i === index ? value : d)
    }));
  };

  const addDiagnosis = () => {
    setFormData(prev => ({
      ...prev,
      diagnosis: [...prev.diagnosis, '']
    }));
  };

  return (
    <form onSubmit={handleGenerateJson} className="space-y-6">
      {/* 患者基本信息 */}
      <div className="bg-white p-4 rounded-lg border">
        <h3 className="text-lg font-semibold mb-3 text-gray-800">患者基本信息</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">姓名</label>
            <input
              type="text"
              value={formData.patientInfo.name}
              onChange={(e) => updatePatientInfo('name', e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
              placeholder="请输入患者姓名"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">性别 *</label>
            <select
              required
              value={formData.patientInfo.gender}
              onChange={(e) => updatePatientInfo('gender', e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
            >
              <option value="男">男</option>
              <option value="女">女</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">年龄 *</label>
            <input
              type="number"
              required
              value={formData.patientInfo.age}
              onChange={(e) => updatePatientInfo('age', e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
              placeholder="岁"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">身高 (cm) *</label>
            <input
              type="number"
              required
              value={formData.patientInfo.height}
              onChange={(e) => updatePatientInfo('height', e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
              placeholder="cm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">当前体重 (kg) *</label>
            <input
              type="number"
              required
              step="0.1"
              value={formData.patientInfo.weight}
              onChange={(e) => updatePatientInfo('weight', e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
              placeholder="kg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">平时体重 (kg)</label>
            <input
              type="number"
              step="0.1"
              value={formData.patientInfo.usualWeight}
              onChange={(e) => updatePatientInfo('usualWeight', e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
              placeholder="发病前体重"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">体重下降时长 (月)</label>
            <input
              type="number"
              value={formData.patientInfo.weightLossDuration}
              onChange={(e) => updatePatientInfo('weightLossDuration', e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
              placeholder="月"
            />
          </div>
        </div>
      </div>

      {/* 病史信息 */}
      <div className="bg-white p-4 rounded-lg border">
        <h3 className="text-lg font-semibold mb-3 text-gray-800">病史信息</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">主诉</label>
            <textarea
              value={formData.chiefComplaint}
              onChange={(e) => setFormData(prev => ({ ...prev, chiefComplaint: e.target.value }))}
              className="w-full px-3 py-2 border rounded-md"
              rows={2}
              placeholder="患者因...入院"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">现病史</label>
            <textarea
              value={formData.presentIllness}
              onChange={(e) => setFormData(prev => ({ ...prev, presentIllness: e.target.value }))}
              className="w-full px-3 py-2 border rounded-md"
              rows={4}
              placeholder="患者...前无明显诱因出现..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">既往史</label>
            <textarea
              value={formData.pastHistory}
              onChange={(e) => setFormData(prev => ({ ...prev, pastHistory: e.target.value }))}
              className="w-full px-3 py-2 border rounded-md"
              rows={3}
              placeholder="高血压病史、糖尿病病史等"
            />
          </div>
        </div>
      </div>

      {/* 体格检查 */}
      <div className="bg-white p-4 rounded-lg border">
        <h3 className="text-lg font-semibold mb-3 text-gray-800">体格检查</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">体温 (°C)</label>
            <input
              type="number"
              step="0.1"
              value={formData.physicalExam.temperature}
              onChange={(e) => updatePhysicalExam('temperature', e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
              placeholder="36.5"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">血压 (mmHg)</label>
            <input
              type="text"
              value={formData.physicalExam.bloodPressure}
              onChange={(e) => updatePhysicalExam('bloodPressure', e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
              placeholder="120/80"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">脉搏 (次/分)</label>
            <input
              type="number"
              value={formData.physicalExam.pulse}
              onChange={(e) => updatePhysicalExam('pulse', e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
              placeholder="72"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">呼吸 (次/分)</label>
            <input
              type="number"
              value={formData.physicalExam.respiration}
              onChange={(e) => updatePhysicalExam('respiration', e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
              placeholder="18"
            />
          </div>
        </div>
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">一般情况</label>
            <input
              type="text"
              value={formData.physicalExam.general}
              onChange={(e) => updatePhysicalExam('general', e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
              placeholder="神志清楚，精神差，消瘦貌等"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">腹部检查</label>
            <input
              type="text"
              value={formData.physicalExam.abdomen}
              onChange={(e) => updatePhysicalExam('abdomen', e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
              placeholder="腹部平软，无压痛等"
            />
          </div>
        </div>
      </div>

      {/* 膳食摄入 */}
      <div className="bg-white p-4 rounded-lg border">
        <h3 className="text-lg font-semibold mb-3 text-gray-800">膳食摄入信息</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">近1周摄入量（占需求%）</label>
            <input
              type="number"
              min="0"
              max="100"
              value={formData.dietaryInfo.intakePercentage}
              onChange={(e) => updateDietaryInfo('intakePercentage', e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
              placeholder="例如 50"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">饮食限制（逗号分隔）</label>
            <input
              type="text"
              value={formData.dietaryInfo.dietaryRestrictions}
              onChange={(e) => updateDietaryInfo('dietaryRestrictions', e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
              placeholder="低盐, 糖尿病饮食"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">吞咽困难</label>
            <select
              value={formData.dietaryInfo.swallowingDifficulty}
              onChange={(e) => updateDietaryInfo('swallowingDifficulty', e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
            >
              <option value="">未填写</option>
              <option value="yes">有</option>
              <option value="no">无</option>
            </select>
          </div>
        </div>
      </div>

      {/* 血常规 */}
      <div className="bg-white p-4 rounded-lg border">
        <h3 className="text-lg font-semibold mb-3 text-gray-800">血常规</h3>
        <div className="space-y-3">
          {formData.bloodRoutine.map((item, index) => (
            <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-center">
              <div className="col-span-1">
                <label className="block text-sm font-medium text-gray-700">{item.name}</label>
              </div>
              <div>
                <input
                  type="text"
                  value={item.value}
                  onChange={(e) => updateLabItem('bloodRoutine', index, 'value', e.target.value)}
                  className="w-full px-3 py-2 border rounded-md"
                  placeholder="数值"
                />
              </div>
              <div>
                <input
                  type="text"
                  value={item.unit}
                  disabled
                  className="w-full px-3 py-2 border rounded-md bg-gray-50 text-gray-500"
                />
              </div>
              <div>
                <select
                  value={item.interpretation}
                  onChange={(e) => updateLabItem('bloodRoutine', index, 'interpretation', e.target.value)}
                  className="w-full px-3 py-2 border rounded-md"
                >
                  <option value="正常">正常</option>
                  <option value="偏高">偏高</option>
                  <option value="偏低">偏低</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 生化检查 */}
      <div className="bg-white p-4 rounded-lg border">
        <h3 className="text-lg font-semibold mb-3 text-gray-800">生化检查</h3>
        <div className="space-y-3">
          {formData.biochemistry.map((item, index) => (
            <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-center">
              <div className="col-span-1">
                <label className="block text-sm font-medium text-gray-700">{item.name}</label>
              </div>
              <div>
                <input
                  type="text"
                  value={item.value}
                  onChange={(e) => updateLabItem('biochemistry', index, 'value', e.target.value)}
                  className="w-full px-3 py-2 border rounded-md"
                  placeholder="数值"
                />
              </div>
              <div>
                <input
                  type="text"
                  value={item.unit}
                  disabled
                  className="w-full px-3 py-2 border rounded-md bg-gray-50 text-gray-500"
                />
              </div>
              <div>
                <select
                  value={item.interpretation}
                  onChange={(e) => updateLabItem('biochemistry', index, 'interpretation', e.target.value)}
                  className="w-full px-3 py-2 border rounded-md"
                >
                  <option value="正常">正常</option>
                  <option value="偏高">偏高</option>
                  <option value="偏低">偏低</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 营养评估 */}
      <div className="bg-white p-4 rounded-lg border">
        <h3 className="text-lg font-semibold mb-3 text-gray-800">营养风险筛查</h3>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">NRS2002评分</label>
          <input
            type="number"
            value={formData.nrs2002Score}
            onChange={(e) => setFormData(prev => ({ ...prev, nrs2002Score: e.target.value }))}
            className="w-full md:w-48 px-3 py-2 border rounded-md"
            placeholder="0-7分"
            min="0"
            max="7"
          />
          <p className="text-xs text-gray-500 mt-1">≥3分提示有营养风险，需要营养干预</p>
        </div>
      </div>

      {/* 初步诊断 */}
      <div className="bg-white p-4 rounded-lg border">
        <h3 className="text-lg font-semibold mb-3 text-gray-800">诊断</h3>
        <div className="space-y-2">
          {formData.diagnosis.map((diag, index) => (
            <div key={index} className="flex gap-2">
              <span className="text-gray-600 pt-2">{index + 1}.</span>
              <input
                type="text"
                value={diag}
                onChange={(e) => updateDiagnosis(index, e.target.value)}
                className="flex-1 px-3 py-2 border rounded-md"
                placeholder="诊断名称（如：胃癌、2型糖尿病）"
              />
            </div>
          ))}
          <button
            type="button"
            onClick={addDiagnosis}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
          >
            + 添加诊断
          </button>
        </div>
      </div>

      {/* 生成按钮 */}
      <div className="flex justify-end">
        <button
          type="submit"
          className="px-6 py-3 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 font-medium transition-colors"
        >
          生成患者数据 JSON
        </button>
      </div>
    </form>
  );
};

export default StructuredTextForm;
