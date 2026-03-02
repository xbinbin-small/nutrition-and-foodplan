# 输入引导参考

## 目标

- 将自然语言病历转为 `PATIENT_SCHEMA` 结构。
- 对缺失必需字段进行最少轮次追问（一次性列出）。

## 自然语言抽取重点

### 患者基本信息

| 字段 | 识别示例 |
|---|---|
| 姓名 | 张三 / 李某某 |
| 性别 | 男 / 女 / 男性 / 女性 |
| 年龄 | 65岁 |
| 身高 | 170cm / 1.70米 |
| 体重 | 55kg / 110斤 |
| 平时体重 | 平时65kg |
| 体重下降时长 | 3个月下降10kg |

### 关键化验

| 指标 | 关键词 | 单位 |
|---|---|---|
| 白蛋白 | 白蛋白 / ALB | g/L |
| 前白蛋白 | 前白蛋白 / PA | mg/L |
| 血红蛋白 | 血红蛋白 / Hb | g/L |
| C反应蛋白 | CRP / C反应蛋白 | mg/L |
| 淋巴细胞计数 | 淋巴细胞 | ×10^9/L |

### 风险评分

- NRS2002 / NRS评分 / 营养风险评分 + 数值

## 必需字段检查

- `patient_info.age`
- `patient_info.height_cm`
- `patient_info.weight_kg`
- `diagnoses`（至少1条）
- 白蛋白或前白蛋白（至少1项）

## 推荐字段（缺失可继续）

- `patient_info.gender`
- `patient_info.usual_weight_kg`
- `patient_info.weight_loss_duration_months`
- `NRS2002_score`
- `lab_results.complete_blood_count` 中血红蛋白
- `lab_results.biochemistry` 中CRP
- `dietary_info.intake_percentage`

## 追问模板

### 缺失必需字段

```text
已获取信息：
✓ [已有信息...]

需要补充（必需）：
1. [字段A]？
2. [字段B]？

请补充后继续评估。
```

### 仅缺推荐字段

```text
已具备评估所需最小信息，可直接生成报告。
建议补充（可选）：
- [字段A]
- [字段B]
```

## 单位标准化

| 输入 | 标准化 |
|---|---|
| 110斤 | 55kg |
| 1.70米 | 170cm |
| 白蛋白28 | 28 g/L |
| 前白蛋白150 | 150 mg/L |

## 处理原则

- 不确定内容不猜测。
- 多来源冲突时标记“数据不一致”，并以可计算字段继续。
