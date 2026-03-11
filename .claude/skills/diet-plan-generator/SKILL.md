---
name: diet-plan-generator
description: 根据患者结构化营养数据生成可执行的 7 天饮食计划与备餐清单。用于在完成或同步营养评估后，输出患者可落地执行的饮食建议、每日能量/蛋白目标、加餐策略和采购备餐要点。触发示例：/diet-plan-generator + 患者JSON、"请基于这份评估给出饮食计划和备餐清单"。
---

# 饮食计划生成技能

## 范围与边界

- 只负责：生成饮食计划与备餐清单。
- 不负责：替代医生处方、药物调整、历史数据检索。
- 输出必须是患者可执行的中文纯文本，不输出推理过程。

## 快速流程

1. 解析输入（优先患者 JSON，可附带营养评估报告）。
2. 检查关键字段，缺失时一次性追问。
3. 计算每日营养目标（能量、蛋白、餐次分配）。
4. 输出固定结构：饮食计划 + 备餐清单 + 执行提醒。
5. 若仓库存在本地食谱/图片索引，按标签/份量匹配并输出 `recipe_id + image_id + file`。
6. 若未维护本地索引，可仅输出文字方案（或提示“暂缺图片”）。
7. 若已配置 Neon 图片库（可选增强），也可从 `diet_images` 中按标签/份量选图并输出 `image_id + url`。

## 输入协议

- 输入字段与缺失补问：见 `references/INPUT_GUIDE.md`
- 目标值与分配规则：见 `references/NUTRITION_TARGETS.md`
- 输出格式：见 `references/OUTPUT_TEMPLATE.md`
- 本地索引（推荐）：见 `references/IMAGE_INDEX_USAGE.md`
- Neon 图片库接入（可选增强）：见 `references/NEON_IMAGE_LIBRARY.md`

### 最小必需字段

- `patient_info.weight_kg`
- `diagnoses`（至少1条）
- `dietary_info.intake_percentage`（缺失可估算，但要标注“估算”）

### 与 nutrition-assessment 协同

- 若同时提供 `nutrition-assessment` 报告，饮食目标要与风险等级一致。
- 若输入存在冲突，先提示冲突，再按可计算数据给出保守方案。

## 输出约束

- 语言：中文，患者能看懂。
- 结构：固定 3 节，不增删标题：
  - 7天饮食计划
  - 采购与备餐清单
  - 执行与复诊提醒
- 每条建议可执行，尽量带数量或频次。
- 不使用 Markdown 符号（`#`、`*`、`-`）。

## 质量门槛

- 推荐值必须带单位（`kcal/d`、`g/d`）。
- 至少给出 3 个加餐/替代方案。
- 合并糖尿病、肾功能异常、吞咽困难时，要给对应限制说明。
- 未提供关键信息时必须标注“需复诊确认”。
