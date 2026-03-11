# Neon MCP Server 配置指南（macOS本地验证）

本文档指导您在macOS上配置Neon MCP Server，用于本地验证数据上传功能。

---

## 前置条件

1. **Neon账号和数据库**
   - 访问 https://neon.com 注册账号
   - 创建一个Postgres数据库项目
   - 在SQL Editor中执行 `scripts/init-database.sql` 初始化表结构

2. **获取Neon API Key**
   - 登录Neon控制台
   - 进入 Profile settings → API Keys
   - 创建新的API Key（选择"Personal"或"Organization"）
   - 复制API Key备用

3. **Claude Desktop**
   - 确保已安装Claude Desktop
   - 如果没有，访问 https://claude.com/download

---

## 配置步骤

### 步骤1：打开Claude Desktop配置文件

**macOS配置文件路径**：
```
~/Library/Application Support/Claude/claude_desktop_config.json
```

**打开方式**：
1. 打开"终端"（Terminal）
2. 运行以下命令打开配置文件夹：
   ```bash
   open ~/Library/Application\ Support/Claude/
   ```
3. 用文本编辑器（如VS Code、TextEdit）打开 `claude_desktop_config.json`

### 步骤2：添加Neon MCP配置

在配置文件的 `mcpServers` 部分添加Neon配置：

```json
{
  "mcpServers": {
    "neon": {
      "command": "npx",
      "args": ["-y", "@neondatabase/mcp-server-neon", "start", "您的API_KEY_HERE"]
    }
  }
}
```

**或使用托管MCP（推荐）**：
```json
{
  "mcpServers": {
    "neon": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.neon.tech/mcp"]
    }
  }
}
```

### 步骤3：保存并重启Claude Desktop

1. 保存配置文件
2. 完全退出Claude Desktop（Cmd+Q）
3. 重新启动Claude Desktop

---

## 验证MCP连接

启动新对话，验证MCP工具可用：

**测试命令1：列出项目**
```
List my Neon projects
```

**测试命令2：查看表结构**
```
Show me the schema of the assessments table in my database
```

**测试命令3：插入测试数据**
```
Insert a new assessment record with user_id '1', patient_name '测试患者', and report_text '测试报告'
```

---

## 常见问题

### Q1：配置文件不存在
**解决**：先打开一次Claude Desktop，会自动创建配置文件

### Q2：MCP工具未显示
**解决**：
1. 检查配置文件JSON格式是否正确（可用 https://jsonlint.com 验证）
2. 确认npx已安装：运行 `npx --version`
3. 查看Claude Desktop日志是否有错误

### Q3：连接Neon数据库失败
**解决**：
1. 确认API Key有效且有权限
2. 使用托管MCP模式（会触发OAuth授权）
3. 检查网络连接

---

## 下一步

配置完成后，您可以：

1. **在本项目中使用MCP工具**：
   - 将患者数据保存到Neon数据库
   - 查询历史评估记录
   - 管理数据库schema

2. **完整工作流示例**：
   ```
   填写表单 → 生成JSON → 复制到Claude Code
   → "保存到数据库" → 查询历史记录验证
   ```

---

## 注意事项

⚠️ **生产环境警告**
Neon MCP Server适用于本地开发和验证。官方不建议用于生产环境。
如需生产部署，请使用传统API集成方案（参见主计划文档）。

📚 **参考链接**
- Neon MCP官方文档：https://neon.com/docs/ai/neon-mcp-server
- GitHub仓库：https://github.com/neondatabase/mcp-server-neon
