# 患者输入协议（PATIENT_SCHEMA）

## 顶层字段

```json
{
  "patient_info": {},
  "diagnoses": [],
  "chief_complaint": "",
  "present_illness": "",
  "past_history": "",
  "physical_exam": {},
  "dietary_info": {},
  "lab_results": {},
  "NRS2002_score": 0
}
```

## 字段定义

### patient_info

- `name`: string，可选
- `gender`: `"男"` | `"女"`，推荐
- `age`: number，必需
- `height_cm`: number，必需
- `weight_kg`: number，必需
- `usual_weight_kg`: number，可选
- `weight_loss_duration_months`: number，可选
- `bmi`: number，可选（可由系统重算）

### diagnoses

- `string[]`，至少1条，必需

### physical_exam（可选）

- `temperature`: number
- `blood_pressure`: string（如 `120/80`）
- `pulse`: number
- `respiration`: number
- `general`: string
- `abdomen`: string

### dietary_info（可选）

- `intake_percentage`: number（0-100）
- `dietary_restrictions`: string[]
- `swallowing_difficulty`: boolean

### lab_results

- `biochemistry`: `{name, value, unit, interpretation?}[]`
- `complete_blood_count`: `{name, value, unit, interpretation?}[]`

## 最小可评估输入示例

```json
{
  "patient_info": {
    "age": 68,
    "height_cm": 170,
    "weight_kg": 52
  },
  "diagnoses": ["胃癌术后"],
  "lab_results": {
    "biochemistry": [
      { "name": "白蛋白", "value": 28, "unit": "g/L" }
    ]
  }
}
```
