-- Neon 数据库初始化脚本
-- 用途：创建评估记录表（assessments）用于存储患者数据和报告
-- 执行方式：在Neon控制台的SQL Editor中执行此脚本
-- 适用于：本地验证MCP数据上传功能

-- 启用UUID扩展（gen_random_uuid依赖）
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 评估记录表（主表，每次评估都独立存储）
-- 设计说明：
-- - user_id使用VARCHAR(50)匹配现有字符串用户ID（如"1", "2"）
-- - patient_data使用JSONB存储完整的患者输入数据
-- - is_deleted用于软删除（审计需要）
CREATE TABLE assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR(50) NOT NULL,
  patient_data JSONB NOT NULL,
  diagnoses TEXT[],
  nrs2002_score NUMERIC(2,0),
  report_text TEXT NOT NULL,
  model_version VARCHAR(50),
  is_deleted BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 索引：优化查询性能
CREATE INDEX idx_assessments_user_id ON assessments(user_id);
CREATE INDEX idx_assessments_created_at ON assessments(created_at DESC);
CREATE INDEX idx_assessments_deleted ON assessments(is_deleted) WHERE is_deleted = TRUE;

-- 验证表创建成功
SELECT 'Table assessments created successfully!' AS status;
