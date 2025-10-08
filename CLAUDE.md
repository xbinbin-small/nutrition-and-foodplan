# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# 智能综合营养评估系统 (CNA)

这是一个基于多智能体系统的医疗营养评估应用，使用文本录入方式，采用 DeepSeek AI 模型进行智能分析和报告生成。

## 核心架构模式

### 前后端分离 + 进程通信架构
- **前端**: Next.js 14 + React 18 + TypeScript + Tailwind CSS
- **后端**: Python多智能体系统 (Microsoft AutoGen框架)
- **通信方式**: Next.js API路由通过子进程调用Python脚本
- **数据流**: 前端 → API路由 → Python子进程(stdin/stdout) → 返回结果
- **输入方式**: 仅支持文本录入（已移除JSON和图像识别模式）

### 智能体系统设计
所有智能体继承自`BaseAgent`基类，使用统一接口规范：
- **CNA_Coordinator**: 中央协调器，管理整个评估流程和数据追溯
- **临床分析智能体**: Clinical_Context_Analyzer, Anthropometric_Evaluator, Biochemical_Interpreter, Dietary_Assessor
- **Diagnostic_Reporter**: 最终报告生成

### AI模型策略与配置

#### 模型版本规范 (2025年更新 - DeepSeek专用)

本项目仅使用 **DeepSeek AI模型系列**：

1. **deepseek-chat** - 中间分析与协调任务
   - 配置变量: `llm_config_deepseek_chat`
   - Base URL: https://api.deepseek.com/v1
   - Temperature: 0.5
   - 用途: 4个临床分析智能体 + CNA_Coordinator + 文本处理服务

2. **deepseek-reasoner** - 最终报告生成
   - 配置变量: `llm_config_deepseek_reasoner`
   - Base URL: https://api.deepseek.com/v1
   - Temperature: 0.7
   - 用途: Diagnostic_Reporter (增强推理能力)

#### 模型配置文件 (backend/config.py)
```python
# DeepSeek API Key
DEEPSEEK_API_KEY = os.getenv("DEEPSEEK_API_KEY")

# LLM Configuration for DeepSeek Chat (中间分析任务)
llm_config_deepseek_chat = {
    "config_list": [{
        "model": "deepseek-chat",
        "api_key": DEEPSEEK_API_KEY,
        "api_type": "openai",
        "base_url": "https://api.deepseek.com/v1",
    }],
    "temperature": 0.5,
}

# LLM Configuration for DeepSeek Reasoner (最终报告生成)
llm_config_deepseek_reasoner = {
    "config_list": [{
        "model": "deepseek-reasoner",
        "api_key": DEEPSEEK_API_KEY,
        "api_type": "openai",
        "base_url": "https://api.deepseek.com/v1",
    }],
    "temperature": 0.7,
}
```

## 完整复刻指南（Mac环境）

### 前置要求

```bash
# 软件版本要求
- Node.js 18.x 或更高 (推荐使用 nvm 管理)
- Python 3.9+ (推荐使用 conda 管理)
- npm 9.x 或更高
```

### 第一步：克隆代码
```bash
git clone [repository_url]
cd nutrition--assessment-7.11
```

### 第二步：安装前端环境
```bash
# 安装Node.js (如果未安装)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 18
nvm use 18

# 安装前端依赖（确保package-lock.json存在以锁定版本）
npm ci  # 使用ci而非install确保版本一致性

# 验证安装
npm list --depth=0
```

### 第三步：配置Python环境
```bash
# 安装Miniconda（如果未安装）
wget https://repo.anaconda.com/miniconda/Miniconda3-latest-MacOSX-x86_64.sh
bash Miniconda3-latest-MacOSX-x86_64.sh

# 创建并激活虚拟环境
conda create -n cna-env python=3.9
conda activate cna-env

# 安装后端依赖（精确版本）
cd backend
pip install -r requirements.txt

# 验证关键包版本
pip show pyautogen openai
```

### 第四步：配置API密钥
```bash
# 创建环境变量文件
cd ..  # 回到项目根目录
cp .env .env.local

# 编辑.env.local，添加API密钥
echo "DEEPSEEK_API_KEY=your_deepseek_api_key_here" >> .env.local

# 获取API密钥：
# DeepSeek API:
#   1. 访问 https://platform.deepseek.com/
#   2. 注册账号并创建API密钥
#   3. 确保有足够的credits
```

### 第五步：验证安装
```bash
# 测试前端
npm run dev
# 访问 http://localhost:3000 确认页面加载

# 测试后端（需要API密钥）
cd backend
python main.py
```

## 常用开发命令

### 前端开发
```bash
# 开发服务器
npm run dev

# 构建生产版本
npm run build

# 生产服务器
npm run start

# 代码检查
npm run lint
```

### 后端开发与测试
```bash
# 激活conda环境
conda activate cna-env

# 安装Python依赖
pip install -r backend/requirements.txt

# 主程序 (通常由API路由调用)
python backend/main.py
```

## 关键技术实现

### 1. 文本输入与处理
前端使用结构化文本表单输入医疗数据：
- **文本录入**: 通过表单输入患者信息和临床数据
- **文本处理**: 使用deepseek-chat模型提取结构化数据
- **核心实现**: `src/components/StructuredTextForm.tsx` + `backend/text_processing_service.py`

### 2. 子进程通信模式
API路由使用Node.js child_process与Python通信：
```typescript
// src/app/api/assessment/route.ts
const pythonProcess = spawn('python3', ['main.py'], { cwd: backendPath });
pythonProcess.stdin.write(JSON.stringify(patientData));
```

### 3. 数据追溯性系统
每个分析步骤生成唯一trace_id，支持完整的决策过程追溯：
- 原始数据 → 智能体分析 → 中间结论 → 最终报告
- 实现位置：`backend/agents/cna_coordinator.py`

## 环境配置要求

### 必需环境变量
```bash
# .env.local (不提交到版本控制)
DEEPSEEK_API_KEY=your_deepseek_api_key_here
```

### Python环境与依赖版本
```text
# Python版本
Python 3.9.x (推荐3.9.18)

# 核心依赖版本 (backend/requirements.txt)
pyautogen              # Microsoft AutoGen框架
python-dotenv          # 环境变量管理
openai                 # OpenAI API客户端（用于DeepSeek）
jsonschema             # JSON数据验证
httpx>=0.28.1          # 异步HTTP客户端
certifi>=2025.6.15     # SSL证书验证
```

### Node.js环境与依赖版本
```json
// package.json 核心依赖
{
  "dependencies": {
    "next": "^14.2.30",     // Next.js框架
    "react": "^18",         // React 18
    "react-dom": "^18",     // React DOM
    "uuid": "^9.0.0"        // UUID生成器
  },
  "devDependencies": {
    "typescript": "^5",     // TypeScript 5
    "tailwindcss": "^3.4.1", // Tailwind CSS
    "@types/react": "^18",  // React类型定义
    "@types/node": "^20"    // Node类型定义
  }
}
```

### 版本锁定策略
- 前端：使用`package-lock.json`锁定精确版本
- 后端：使用`pip freeze > requirements.txt`导出精确版本
- 建议定期更新并测试兼容性

## API端点

### `/api/assessment` (POST)
主要营养评估接口：
- 输入：`{patient_data: {...}}`
- 输出：营养评估报告
- 模型：使用 deepseek-chat 和 deepseek-reasoner

### `/api/process-text` (POST)
文本处理接口：
- 输入：`{text: "医疗文本内容..."}`
- 输出：结构化患者数据JSON
- 使用模型：deepseek-chat

## 关键设计决策

### 1. 为什么使用子进程而非HTTP API？
- 简化部署：避免运行独立的Python服务
- 数据安全：避免敏感患者数据通过网络传输
- 资源管理：每次评估独立的进程，避免内存泄露

### 2. 为什么采用多智能体架构？
- 专业化分工：每个智能体专注特定医学领域
- 可追溯性：清晰的决策链条和责任划分
- 可扩展性：易于添加新的分析维度

### 3. 为什么只使用DeepSeek模型？
- **统一性**: 单一模型系列，简化配置和维护
- **成本效益**: deepseek-chat处理分析任务成本低
- **推理能力**: deepseek-reasoner提供强大的临床推理
- **可靠性**: 减少模型切换带来的不确定性

## 开发注意事项

### 智能体开发
- 继承`BaseAgent`基类确保接口一致性
- 使用结构化输出格式
- 实现完善的错误处理和重试机制
- 位置：`backend/agents/`

### API路由开发
- 使用TypeScript确保类型安全
- 实现适当的超时和错误处理
- 位置：`src/app/api/`

### 前端组件开发
- 优先使用Tailwind CSS工具类
- 实现响应式设计
- 位置：`src/components/`, `src/app/`

### 配置管理
- 环境变量通过`backend/config.py`统一管理
- 模型配置：仅包含 DeepSeek 相关配置
- API密钥安全存储，不提交到版本控制

---

**版本**: 3.0
**更新日期**: 2025-01-07
**适用范围**: Claude Code开发指南 - DeepSeek专用版
