# Skill 使用指南

本文档记录项目中两个 Claude Code Skill 的调用方式。

## 两个 Skill 概览

| Skill | 用途 | 调用命令 |
|-------|------|----------|
| `nutrition-assessment` | 生成营养评估报告（PES诊断） | `/nutrition-assessment` |
| `diet-plan-generator` | 生成 7 天饮食计划与备餐清单 | `/diet-plan-generator` |

## 调用方式

### 方式一：先输入命令，再粘贴 JSON（推荐）

```
你: /nutrition-assessment
[粘贴患者 JSON 数据]
```

### 方式二：命令 + JSON 一起发送

```
/nutrition-assessment
{
  "patient_info": { "age": 65, "height_cm": 170, "weight_kg": 55 },
  "diagnoses": ["胃癌术后"],
  "lab_results": { "biochemistry": [{ "name": "白蛋白", "value": 32, "unit": "g/L" }] }
}
```

## 完整工作流程

```
┌─────────────────────────────────────────────────────────────┐
│  第一步：Web 前端                                            │
│  ────────────────────                                       │
│  1. 填写表单（患者信息、诊断、化验等）                          │
│  2. 点击「生成患者数据 JSON」                                 │
│  3. 点击「复制患者数据」                                      │
└─────────────────────────────────────────────────────────────┘
                            ↓ JSON 在剪贴板
┌─────────────────────────────────────────────────────────────┐
│  第二步：Claude Code                                         │
│  ────────────────────────────                                │
│  输入：/nutrition-assessment                                 │
│  粘贴：患者 JSON                                             │
│  输出：营养评估报告（复制）                                   │
└─────────────────────────────────────────────────────────────┘
                            ↓ 报告在剪贴板
┌─────────────────────────────────────────────────────────────┐
│  第三步：Web 前端                                            │
│  ────────────────────                                       │
│  1. 点击「从剪贴板粘贴报告」                                  │
│  2. 点击「保存到 Neon」                                      │
└─────────────────────────────────────────────────────────────┘
                            ↓ 可选
┌─────────────────────────────────────────────────────────────┐
│  第四步（可选）：Claude Code                                  │
│  ────────────────────────────                                │
│  输入：/diet-plan-generator                                  │
│  粘贴：患者 JSON + 评估报告                                  │
│  输出：7 天饮食计划                                          │
└─────────────────────────────────────────────────────────────┘
```

## 必需字段

### nutrition-assessment 必需字段

- `patient_info.age`（年龄）
- `patient_info.height_cm`（身高）
- `patient_info.weight_kg`（体重）
- `diagnoses`（诊断，至少1条）
- `lab_results.biochemistry` 中至少一项：白蛋白或前白蛋白

### diet-plan-generator 最小必需字段

- `patient_info.weight_kg`（体重）
- `diagnoses`（至少1条诊断）

## 输出格式约束

### nutrition-assessment 输出（三段固定）

```
营养诊断（PES格式）
[1-2句PES诊断]

主要营养问题
1. [问题名称]：[严重程度 + 证据]
2. ...

营养干预建议
1. 能量目标：[xx-xx kcal/kg/d]
2. 蛋白质目标：[xx-xx g/kg/d]
3. ...
```

### diet-plan-generator 输出（三段固定）

```
7天饮食计划
1. 每日目标：[能量] kcal/d；[蛋白] g/d
2. 餐次安排
3. 每日执行模板

采购与备餐清单
1. 一周采购清单
2. 备餐建议
3. 不推荐项

执行与复诊提醒
1. 每日打卡
2. 预警阈值
3. 复诊时间
```

## 约束

- 不输出引导语
- 不使用 Markdown 符号（`#`、`*`、`-`）
- 缺少必需字段时先追问，不编造数据
- 推荐值必须带单位

## 相关文档

- [README.md](../README.md) - 项目完整文档
- [nutrition-assessment/SKILL.md](../skills/nutrition-assessment/SKILL.md) - 评估技能详情
- [diet-plan-generator/SKILL.md](../skills/diet-plan-generator/SKILL.md) - 饮食计划技能详情
