# 智能营养评估系统（Claude Code 协作版）

一个面向临床营养团队的结构化评估工作台。  
Web 负责录入与展示，Claude Code + Skill 负责医学推理与报告生成。

## 协作工作流

```text
医生录入患者信息
  -> Web 生成患者 JSON
  -> 复制到 Claude Code /nutrition-assessment
  -> Claude Code 输出评估报告
  -> 粘贴回 Web 完成展示与复核
  -> 一键保存到 Neon + 历史调阅
```

## 完整使用流程（图文详解）

### 方式一：先输入命令，再粘贴 JSON

**第一步：** 在 Claude Code 对话框中输入 `/nutrition-assessment`

**第二步：** 粘贴患者 JSON 数据

**第三步：** 获得营养评估报告，复制

### 方式二：命令 + JSON 一起发送

```
/nutrition-assessment
{
  "patient_info": { "age": 65, "height_cm": 170, "weight_kg": 55 },
  "diagnoses": ["胃癌术后"],
  "lab_results": { "biochemistry": [{ "name": "白蛋白", "value": 32, "unit": "g/L" }] }
}
```

### 完整工作流程图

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
│  第二步：Claude Code 对话框                                  │
│  ────────────────────────────                                │
│  输入：/nutrition-assessment                                 │
│  然后粘贴 JSON 数据                                          │
│                                                             │
│  示例：                                                      │
│  /nutrition-assessment                                      │
│  {                                                          │
│    "patient_info": { ... },                                 │
│    "diagnoses": ["胃癌"],                                   │
│    ...                                                      │
│  }                                                          │
└─────────────────────────────────────────────────────────────┘
                            ↓ Claude 生成评估报告
┌─────────────────────────────────────────────────────────────┐
│  第三步：复制报告回 Web                                       │
│  ──────────────────────────                                 │
│  1. 复制 Claude 输出的报告                                   │
│  2. 回到 Web 页面，点击「从剪贴板粘贴报告」                     │
│  3. 点击「保存到 Neon」持久化                                 │
└─────────────────────────────────────────────────────────────┘
```

### 两个 Skill 的调用说明

| Skill | 用途 | 调用方式 |
|-------|------|----------|
| `/nutrition-assessment` | 生成营养评估报告 | 输入命令后粘贴 JSON |
| `/diet-plan-generator` | 生成 7 天饮食计划 | 评估完成后，输入命令后粘贴 JSON + 评估报告 |

### 关键点

1. **必须使用 slash 命令** - 输入 `/nutrition-assessment` 或 `/diet-plan-generator` 来触发技能
2. **粘贴 JSON 后技能才会处理** - 命令后需要粘贴患者数据
3. **缺少必需字段时会追问** - 技能会检查数据完整性

### 必需字段清单

**营养评估 (nutrition-assessment) 必需：**
- `patient_info.age`（年龄）
- `patient_info.height_cm`（身高）
- `patient_info.weight_kg`（体重）
- `diagnoses`（诊断）
- `lab_results.biochemistry` 中至少一项：白蛋白或前白蛋白

**饮食计划 (diet-plan-generator) 必需：**
- `patient_info.weight_kg`（体重）
- `diagnoses`（至少1条诊断）

## 快速开始

```bash
npm install
npm run setup
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000)

## 默认账号（仅开发环境）

| 用户名 | 密码 | 角色 |
|---|---|---|
| admin | admin123 | 管理员 |
| doctor | doctor123 | 医生 |

> 首次执行 `npm run setup` 会自动生成 `data/users.json`。

## 项目结构

```text
.
├── src/
│   ├── app/                               # 页面与认证 API
│   ├── components/                        # 录入表单与报告展示
│   ├── contexts/                          # AuthContext
│   └── lib/                               # 认证与基础工具
├── .claude/
│   ├── rules/                             # Claude Code 协作规则
│   └── skills/nutrition-assessment/       # 临床营养 Skill
│       ├── SKILL.md
│       └── references/
├── examples/                              # 示例患者数据
├── scripts/
│   └── init-users.js                      # 默认账号初始化
└── data/
    └── users.json                         # 本地账号数据（运行时生成）
```

## Skill 设计原则

- `SKILL.md` 只保留流程与边界。
- 诊断阈值、输入协议、输出模板全部在 `references/`。
- 规则单一来源，避免提示词漂移。

## 常用命令

```bash
npm run dev
npm run lint
npm run build
npm run init-users
npm run validate:diet-assets
```

## 食谱图片索引（新增）

- 标准食谱库：`data/recipe-catalog.json`
- 图片索引：`data/diet-image-index.json`
- 图片目录：`public/diet-images/`
- 规则文档：`docs/DIET_IMAGE_INDEX_SETUP.md`

你只需要：

1. 把图片放进 `public/diet-images/`
2. 在索引 JSON 中填写 `image_id/recipe_id/file/portion_weight_g`
3. 运行 `npm run validate:diet-assets` 校验编号和重量匹配关系

## 环境变量

复制 `.env.example` 为 `.env.local` 并配置：

- `JWT_SECRET`：JWT 签名密钥（生产环境必须替换）。
- `DATABASE_URL`：Neon Postgres 连接串（用于保存报告与历史查询）。

## Neon 持久化（新增）

- 页面右侧新增了：
  - `保存到 Neon`：把 `patient_data + report_text + diagnoses + NRS2002` 写入 `assessments` 表。
  - `加载历史记录`：拉取当前登录用户最近 20 条记录并支持一键回填。
- API：
  - `POST /api/assessments` 保存记录
  - `GET /api/assessments?limit=20` 查询记录
