/**
 * Python工具函数
 * 用于处理Python命令查找和进程管理
 */

import { execSync } from 'child_process';

/**
 * 获取Python可执行文件路径
 * 优先使用环境变量 PYTHON_PATH
 * 如果未设置，尝试常见的Python命令
 */
export function getPythonCommand(): string {
  // 优先使用环境变量配置
  if (process.env.PYTHON_PATH) {
    return process.env.PYTHON_PATH;
  }

  // 尝试常见的Python命令
  const pythonCommands = ['python3', 'python', '/usr/bin/python3', '/usr/bin/python'];

  for (const cmd of pythonCommands) {
    try {
      // 尝试执行 --version 来验证命令是否可用
      execSync(`${cmd} --version`, { stdio: 'ignore' });
      console.log(`找到可用的Python命令: ${cmd}`);
      return cmd;
    } catch (error) {
      // 命令不可用，继续尝试下一个
      continue;
    }
  }

  // 如果所有尝试都失败，返回默认值并记录警告
  console.warn('未找到可用的Python命令，使用默认值 python3');
  return 'python3';
}

/**
 * 验证Python环境是否可用
 */
export function validatePythonEnvironment(): boolean {
  try {
    const pythonCmd = getPythonCommand();
    execSync(`${pythonCmd} --version`, { stdio: 'ignore' });
    return true;
  } catch (error) {
    console.error('Python环境验证失败:', error);
    return false;
  }
}
