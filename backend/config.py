import os
from dotenv import load_dotenv

# 先加载 .env，然后加载 .env.local （优先级更高）
load_dotenv(dotenv_path='../.env')
load_dotenv(dotenv_path='../.env.local', override=True)

# DeepSeek API Key
DEEPSEEK_API_KEY = os.getenv("DEEPSEEK_API_KEY")

# ==================== 模型配置 ====================
# 本项目仅使用 DeepSeek 系列模型

# ========== DeepSeek系列模型 ==========

# LLM Configuration for DeepSeek Chat (中间分析任务)
# 用途：Clinical_Context_Analyzer, Anthropometric_Evaluator, Biochemical_Interpreter,
#       Dietary_Assessor, CNA_Coordinator, 文本处理服务
llm_config_deepseek_chat = {
    "config_list": [
        {
            "model": "deepseek-chat",
            "api_key": DEEPSEEK_API_KEY,
            "api_type": "openai",
            "base_url": "https://api.deepseek.com/v1",
        }
    ],
    "temperature": 0.5,  # 较低温度，保证分析准确性
}

# LLM Configuration for DeepSeek Reasoner (最终报告生成)
# 用途：Diagnostic_Reporter
# 优势：提供更强的推理能力和高质量的临床分析
llm_config_deepseek_reasoner = {
    "config_list": [
        {
            "model": "deepseek-reasoner",
            "api_key": DEEPSEEK_API_KEY,
            "api_type": "openai",
            "base_url": "https://api.deepseek.com/v1",
        }
    ],
    "temperature": 0.7,  # 较高温度，生成更自然的报告
}
