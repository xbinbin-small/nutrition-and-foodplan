"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ReportDisplay from "@/components/ReportDisplay";
import StructuredTextForm from "@/components/StructuredTextForm";
import { useAuth } from "@/contexts/AuthContext";

interface AssessmentResult {
  report?: string;
  error?: string;
  [key: string]: any;
}

export default function Home() {
  const { user, logout, loading } = useAuth();
  const router = useRouter();

  // 路由保护：未登录用户重定向到登录页
  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  const [patientData, setPatientData] = useState("");
  const [assessmentResult, setAssessmentResult] = useState<AssessmentResult | string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [copySuccess, setCopySuccess] = useState("");
  const [isProcessingText, setIsProcessingText] = useState(false);

  // 认证加载中或未登录时显示加载状态
  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-indigo-600 border-r-transparent"></div>
          <p className="mt-4 text-gray-600">加载中...</p>
        </div>
      </div>
    );
  }

  // 处理文本录入
  const handleTextProcessing = async (formattedText: string) => {
    if (!formattedText.trim()) {
      alert("请输入医疗文本内容");
      return;
    }

    setIsProcessingText(true);

    try {
      const res = await fetch("/api/process-text", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: formattedText
        }),
      });

      if (!res.ok) {
        throw new Error("文本处理失败");
      }

      const result = await res.json();

      // 将处理后的结果设置到患者数据输入框
      setPatientData(JSON.stringify(result.extracted_data, null, 2));
    } catch (error) {
      alert(`文本处理出错: ${error instanceof Error ? error.message : "未知错误"}`);
    } finally {
      setIsProcessingText(false);
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    setAssessmentResult("");
    try {
      let parsedData;
      try {
        parsedData = JSON.parse(patientData);
      } catch (error) {
        if (error instanceof Error) {
          setAssessmentResult(`JSON格式无效: ${error.message}`);
        } else {
          setAssessmentResult("JSON格式无效");
        }
        setIsLoading(false);
        return;
      }

      const res = await fetch("/api/assessment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          patient_data: parsedData
        }),
      });

      if (!res.ok) {
        throw new Error("评估请求失败");
      }

      const result = await res.json();
      setAssessmentResult(result);
    } catch (error) {
      if (error instanceof Error) {
        setAssessmentResult(`发生错误: ${error.message}`);
      } else {
        setAssessmentResult("发生未知错误");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (assessmentResult) {
      let textToCopy = "";

      // 如果assessmentResult是对象，提取报告文本
      if (typeof assessmentResult === 'object' && assessmentResult.report) {
        textToCopy = assessmentResult.report;
      }
      // 如果有错误，显示错误信息
      else if (typeof assessmentResult === 'object' && assessmentResult.error) {
        textToCopy = `评估出错: ${assessmentResult.error}`;
      }
      // 如果是字符串，直接使用
      else if (typeof assessmentResult === 'string') {
        textToCopy = assessmentResult;
      }
      // 其他情况，转换为JSON格式
      else {
        textToCopy = JSON.stringify(assessmentResult, null, 2);
      }

      navigator.clipboard.writeText(textToCopy).then(() => {
        setCopySuccess("已成功复制到剪贴板!");
        setTimeout(() => setCopySuccess(""), 2000);
      }, () => {
        setCopySuccess("复制失败。");
        setTimeout(() => setCopySuccess(""), 2000);
      });
    }
  };

  return (
    <main className="flex min-h-screen flex-col bg-gray-50">
      {/* 用户导航栏 */}
      <div className="w-full bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-8 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-lg">
                {user?.name.charAt(0)}
              </span>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-800">
                {user?.name}
              </p>
              <p className="text-xs text-gray-500">
                {user?.role === 'admin' ? '管理员' : '医生用户'}
              </p>
            </div>
          </div>
          <button
            onClick={() => logout()}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
          >
            登出
          </button>
        </div>
      </div>

      {/* 主内容区域 */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-6xl">
          <h1 className="text-4xl font-bold text-center mb-8 text-gray-800">
            智能营养评估
          </h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="flex flex-col">
            <div className="mb-4">
              <h3 className="mb-4 text-lg font-semibold text-gray-800">
                结构化医疗文本录入
              </h3>
              <StructuredTextForm
                onSubmit={handleTextProcessing}
                isProcessing={isProcessingText}
              />
              {patientData && (
                <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-md">
                  <p className="text-sm text-green-700">
                    ✓ 文本已成功解析为结构化数据，请在下方JSON编辑器中检查并修改
                  </p>
                </div>
              )}
            </div>

            <label htmlFor="patientData" className="mb-2 font-semibold text-gray-700">
              患者信息 (JSON格式)
              {patientData && (
                <span className="text-sm text-green-600 ml-2">
                  (文本已解析，请检查并编辑)
                </span>
              )}
            </label>
            <textarea
              id="patientData"
              rows={20}
              className="p-4 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition font-mono text-sm"
              placeholder="在此处粘贴患者的JSON数据..."
              value={patientData}
              onChange={(e) => setPatientData(e.target.value)}
            />

            <button
              onClick={handleSubmit}
              disabled={isLoading || !patientData}
              className="mt-4 px-6 py-3 bg-blue-600 text-white font-semibold rounded-md shadow-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? "评估中..." : "开始评估"}
            </button>
          </div>

          <div className="flex flex-col">
            <label htmlFor="assessmentResult" className="mb-2 font-semibold text-gray-700">
              评估报告
            </label>
            <div
              id="assessmentResult"
              className="p-4 border border-gray-300 rounded-md bg-white shadow-sm h-full min-h-[300px]"
            >
              <ReportDisplay result={assessmentResult} />
            </div>
            {assessmentResult && (
              <div className="mt-4 flex justify-between items-center">
                <button
                  onClick={copyToClipboard}
                  className="px-4 py-2 bg-gray-600 text-white font-semibold rounded-md shadow-md hover:bg-gray-700 transition-colors"
                >
                  复制报告
                </button>
                {copySuccess && <span className="text-green-500">{copySuccess}</span>}
              </div>
            )}
          </div>
        </div>
        </div>
      </div>
    </main>
  );
}