# 架构总纲

## 使命

构建一个可被临床团队稳定使用的营养评估工作台：  
输入结构化、规则可追溯、输出可执行、协作面向 Claude Code。

## 全局架构

```text
医生录入 -> Web 生成患者 JSON -> Claude Code /nutrition-assessment -> 生成报告 -> Web 展示
```

## 分层职责

- `src/components/StructuredTextForm.tsx`  
  负责采集与标准化患者数据，输出 JSON 协议。
- `src/components/ReportDisplay.tsx`  
  负责报告文本可读化展示，不参与医学推理。
- `src/app/api/auth/*` + `src/lib/auth.ts`  
  负责登录态与访问控制。
- `.claude/skills/nutrition-assessment/`  
  负责医学规则、诊断阈值、输出模板，是临床知识层。

## 设计原则

- Web 不做医学推理，Claude Code Skill 才做推理。
- 协议先行：字段定义以 `PATIENT_SCHEMA` 为准。
- 单一事实源：规则只在 skill references 维护。
- 任何功能变更必须同时考虑“录入端”和“输出端”一致性。
