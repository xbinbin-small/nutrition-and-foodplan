# 输入引导

## 优先输入

1. 患者 JSON（与 `nutrition-assessment` 共用结构）。
2. 可选附加：营养评估报告正文（用于风险一致性对齐）。
3. 若仓库可用：`data/recipe-catalog.json` + `data/diet-image-index.json`（用于编号化引用图片）。

## 关键字段

### 必需

- `patient_info.weight_kg`
- `diagnoses`（至少1条）

### 强烈推荐

- `patient_info.age`
- `patient_info.height_cm`
- `patient_info.bmi`
- `dietary_info.intake_percentage`
- `dietary_info.dietary_restrictions`
- `dietary_info.swallowing_difficulty`
- `lab_results.biochemistry`（白蛋白、血糖、钾、钠）
- `NRS2002_score`

## 缺失处理

- 缺必需字段：一次性追问后再输出。
- 仅缺推荐字段：继续输出，但标注“需复诊确认”。

## 一次性追问模板

```text
已获取信息：
✓ [已有字段...]

还需补充（关键）：
1. 当前体重（kg）？
2. 主要诊断（至少1项）？

补充后我将输出 7天饮食计划 + 备餐清单。
```

## 处理原则

- 不编造未提供数据。
- 单位异常先标准化（斤->kg，米->cm）。
- 数据冲突时，提示冲突并采用保守方案。
