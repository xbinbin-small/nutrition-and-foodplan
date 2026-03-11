# Claude Code 协作规则

## 协作定位

本项目默认与 Claude Code 协作，Skill 为核心推理单元。  
目标不是“写长提示词”，而是“沉淀稳定规则体系”。

## Skill 结构要求

```text
.claude/skills/nutrition-assessment/
├── SKILL.md                  # 流程与边界
└── references/
    ├── PATIENT_SCHEMA.md     # 输入协议
    ├── INPUT_GUIDE.md        # 自然语言抽取与补问
    ├── NUTRITION_CRITERIA.md # 诊断阈值
    ├── PES_FORMAT.md         # 诊断句式
    └── OUTPUT_TEMPLATE.md    # 输出模板
```

## 强制约束

- `SKILL.md` 只写流程，不堆叠参考表。
- 阈值与分级只能在 `references` 一处维护。
- 输出固定三段：PES、主要问题、干预建议。
- 遇到缺失数据先补问，不可凭空补全。

## 质量标准

- 每个结论都能回溯到输入数据或规则阈值。
- 输出必须可直接用于病区沟通与执行。
