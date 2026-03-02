---
name: nutrition-assessment
description: |
  临床营养评估报告生成技能。用于根据患者结构化数据或自然语言病历，
  输出 3 段式营养评估结果：PES营养诊断、主要营养问题、营养干预建议。

  触发示例：
  - /nutrition-assessment + 患者JSON
  - “请根据这份病历生成营养评估报告”
license: MIT
metadata:
  author: nutrition-assessment-team
  version: "4.0"
  language: "zh-CN"
---

# 临床营养评估技能

## 范围与边界

- 只负责：**单次患者评估报告生成**。
- 不负责：历史记录检索、导出、文件存档、趋势分析。
- 输出必须是可直接粘贴回前端的中文纯文本报告。

## 快速流程

1. 解析输入（JSON优先；自然语言需先结构化）。
2. 检查必需字段，不足时一次性追问。
3. 基于 GLIM/NRS2002/PES 生成报告。
4. 只输出报告正文，不添加寒暄或解释过程。

## 输入协议

- 标准字段与示例：见 `references/PATIENT_SCHEMA.md`
- 自然语言解析与补问模板：见 `references/INPUT_GUIDE.md`

### 必需字段

- `patient_info.age`
- `patient_info.height_cm`
- `patient_info.weight_kg`
- `diagnoses`
- `lab_results.biochemistry` 中至少一项：白蛋白或前白蛋白

### 缺失信息处理

- 缺必需字段：先提问再评估。
- 仅缺推荐字段：提示“可补充”，允许继续。
- 严禁编造未提供数据；可使用“未提供/无法判断”表述。

## 评估规则路由

- 诊断标准：`references/NUTRITION_CRITERIA.md`
- PES 书写规范：`references/PES_FORMAT.md`
- 输出模板：`references/OUTPUT_TEMPLATE.md`

### 执行顺序

1. 人体测量与体重变化计算。
2. 生化指标与炎症状态联读。
3. NRS2002 风险判定。
4. GLIM 诊断与分级。
5. 形成 PES 主诊断。
6. 给出分层干预建议（能量、蛋白、途径、监测）。

## 输出约束

- 语言：中文临床术语，简洁可执行。
- 结构：固定 3 节，不增删标题：
  - 营养诊断（PES格式）
  - 主要营养问题
  - 营养干预建议
- 长度：约 400-600 字。
- 正文不使用 Markdown 标记符号（`#`、`*`、`-`）。

## 质量门槛

- 结论必须可追溯到输入数据或阈值规则。
- 炎症状态下对白蛋白解读须加限定语。
- 推荐值必须带单位（`kcal/kg/d`、`g/kg/d`）。
- 未提供关键化验时，不做过度确定性判断。

## 异常场景

- 数据冲突（如体重下降与当前体重不一致）：优先提示冲突并按“可计算数据”评估。
- 单位异常（斤、米等）：按 `INPUT_GUIDE` 规则标准化后再评估。
