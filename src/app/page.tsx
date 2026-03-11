"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ReportDisplay from "@/components/ReportDisplay";
import StructuredTextForm from "@/components/StructuredTextForm";
import { useAuth } from "@/contexts/AuthContext";

interface AssessmentHistoryItem {
  id: string;
  reportText: string;
  patientData: Record<string, unknown>;
  diagnoses: string[];
  nrs2002Score: number | null;
  createdAt: string;
}

interface MaterialSection {
  id: string;
  title: string;
  lines: string[];
}

interface PatientMaterialPack {
  patientName: string;
  generatedAt: string;
  sections: MaterialSection[];
}

export default function Home() {
  const { user, logout, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  const [patientDataJson, setPatientDataJson] = useState<Record<string, unknown> | null>(null);
  const [reportText, setReportText] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [historyItems, setHistoryItems] = useState<AssessmentHistoryItem[]>([]);
  const [isGeneratingMaterials, setIsGeneratingMaterials] = useState(false);
  const [materialPack, setMaterialPack] = useState<PatientMaterialPack | null>(null);
  const [activeMaterialSectionId, setActiveMaterialSectionId] = useState<string>("");

  const showStatus = (message: string, timeoutMs = 3000) => {
    setStatusMessage(message);
    setTimeout(() => setStatusMessage(""), timeoutMs);
  };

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

  const handleJsonGenerated = (jsonData: object) => {
    setPatientDataJson(jsonData as Record<string, unknown>);
    showStatus("✓ 患者数据已生成，请点击「复制患者数据」");
  };

  const copyPatientData = () => {
    if (!patientDataJson) {
      showStatus("请先填写并生成患者数据", 2000);
      return;
    }

    const jsonString = JSON.stringify(patientDataJson, null, 2);
    navigator.clipboard.writeText(jsonString).then(
      () => {
        showStatus("✓ 患者数据已复制！请在 Claude Code 中使用 /nutrition-assessment 技能生成报告", 5000);
      },
      () => {
        showStatus("复制失败，请手动复制", 2000);
      }
    );
  };

  const pasteReport = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text.trim()) {
        setReportText(text);
        showStatus("✓ 报告已粘贴", 2000);
      } else {
        showStatus("剪贴板为空", 2000);
      }
    } catch {
      showStatus("无法访问剪贴板，请手动粘贴", 2000);
    }
  };

  const clearAll = () => {
    setPatientDataJson(null);
    setReportText("");
    setMaterialPack(null);
    setActiveMaterialSectionId("");
    showStatus("已清空", 2000);
  };

  const saveAssessmentToNeon = async () => {
    if (!patientDataJson) {
      showStatus("请先生成患者数据", 2500);
      return;
    }

    if (!reportText.trim()) {
      showStatus("请先粘贴评估报告，再保存", 2500);
      return;
    }

    setIsSaving(true);

    try {
      const response = await fetch("/api/assessments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          patientData: patientDataJson,
          reportText,
          modelVersion: "nutrition-assessment-v4",
        }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "保存失败");
      }

      showStatus(`✓ 已保存到 Neon（记录ID: ${payload.assessment.id.slice(0, 8)}...）`, 4500);
      await fetchAssessmentHistory();
    } catch (error) {
      if (error instanceof Error) {
        showStatus(`保存失败：${error.message}`, 5000);
      } else {
        showStatus("保存失败，请稍后重试", 5000);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const fetchAssessmentHistory = async () => {
    setIsLoadingHistory(true);

    try {
      const response = await fetch("/api/assessments?limit=20", {
        credentials: "include",
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "加载历史失败");
      }

      setHistoryItems(payload.assessments ?? []);
      showStatus(`✓ 已加载 ${payload.assessments?.length ?? 0} 条历史记录`, 2500);
    } catch (error) {
      if (error instanceof Error) {
        showStatus(`加载历史失败：${error.message}`, 5000);
      } else {
        showStatus("加载历史失败，请稍后重试", 5000);
      }
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const applyHistoryRecord = (item: AssessmentHistoryItem) => {
    setPatientDataJson(item.patientData);
    setReportText(item.reportText);
    setMaterialPack(null);
    setActiveMaterialSectionId("");
    showStatus("✓ 已回填该历史评估", 2500);
  };

  const generatePatientMaterials = async () => {
    if (!patientDataJson) {
      showStatus("请先生成患者数据", 2500);
      return;
    }

    if (!reportText.trim()) {
      showStatus("请先粘贴评估报告，再生成患者材料", 2500);
      return;
    }

    setIsGeneratingMaterials(true);

    try {
      const response = await fetch("/api/materials/preview", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          patientData: patientDataJson,
          reportText,
        }),
      });

      const payload = (await response.json()) as {
        materials?: PatientMaterialPack;
        error?: string;
      };

      if (!response.ok || !payload.materials) {
        throw new Error(payload.error || "生成患者材料失败");
      }

      setMaterialPack(payload.materials);
      setActiveMaterialSectionId(payload.materials.sections[0]?.id ?? "");
      showStatus("✓ 已生成患者版材料包", 3500);
    } catch (error) {
      if (error instanceof Error) {
        showStatus(`生成失败：${error.message}`, 5000);
      } else {
        showStatus("生成失败，请稍后重试", 5000);
      }
    } finally {
      setIsGeneratingMaterials(false);
    }
  };

  const activeMaterialSection =
    materialPack?.sections.find((section) => section.id === activeMaterialSectionId) ?? null;

  const copyMaterialSection = async () => {
    if (!activeMaterialSection) {
      showStatus("请先生成并选择一个材料章节", 2500);
      return;
    }

    const text = `${activeMaterialSection.title}\n${activeMaterialSection.lines
      .map((line, index) => `${index + 1}. ${line}`)
      .join("\n")}`;

    try {
      await navigator.clipboard.writeText(text);
      showStatus("✓ 当前章节已复制", 2500);
    } catch {
      showStatus("复制失败，请手动复制", 2500);
    }
  };

  const copyAllMaterials = async () => {
    if (!materialPack) {
      showStatus("请先生成患者版材料", 2500);
      return;
    }

    const content = materialPack.sections
      .map((section) => {
        const lines = section.lines.map((line, index) => `${index + 1}. ${line}`).join("\n");
        return `${section.title}\n${lines}`;
      })
      .join("\n\n");

    try {
      await navigator.clipboard.writeText(content);
      showStatus("✓ 全部患者材料已复制", 2500);
    } catch {
      showStatus("复制失败，请手动复制", 2500);
    }
  };

  return (
    <main className="flex min-h-screen flex-col bg-gray-50">
      <div className="w-full bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-8 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-lg">{user?.name.charAt(0)}</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-800">{user?.name}</p>
              <p className="text-xs text-gray-500">{user?.role === "admin" ? "管理员" : "医生用户"}</p>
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

      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-6xl">
          <h1 className="text-4xl font-bold text-center mb-4 text-gray-800">智能营养评估</h1>
          <p className="text-center text-gray-600 mb-8">
            填写患者数据 → 复制到 Claude Code → 使用 Skill 生成报告 → 一键保存到 Neon
          </p>

          {statusMessage && (
            <div className="mb-6 p-3 bg-indigo-50 border border-indigo-200 rounded-md text-center">
              <p className="text-indigo-700">{statusMessage}</p>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="flex flex-col">
              <h3 className="mb-4 text-lg font-semibold text-gray-800">1. 录入患者数据</h3>
              <StructuredTextForm onJsonGenerated={handleJsonGenerated} />

              {patientDataJson && (
                <div className="mt-4 space-y-3">
                  <div className="p-3 bg-green-50 border border-green-200 rounded-md">
                    <p className="text-sm text-green-700 mb-2">✓ 已生成患者数据 JSON</p>
                    <pre className="text-xs bg-white p-2 rounded border max-h-40 overflow-auto">
                      {JSON.stringify(patientDataJson, null, 2)}
                    </pre>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={copyPatientData}
                      className="flex-1 px-4 py-2 bg-indigo-600 text-white font-semibold rounded-md hover:bg-indigo-700 transition-colors"
                    >
                      复制患者数据
                    </button>
                    <button
                      onClick={clearAll}
                      className="px-4 py-2 bg-gray-200 text-gray-700 font-semibold rounded-md hover:bg-gray-300 transition-colors"
                    >
                      清空
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col">
              <h3 className="mb-4 text-lg font-semibold text-gray-800">2. 评估报告</h3>

              <div className="mb-4">
                <button
                  onClick={pasteReport}
                  className="w-full px-4 py-2 bg-green-600 text-white font-semibold rounded-md hover:bg-green-700 transition-colors"
                >
                  从剪贴板粘贴报告
                </button>
                <p className="text-xs text-gray-500 mt-1 text-center">或在下方文本框中手动粘贴</p>
              </div>

              <textarea
                value={reportText}
                onChange={(e) => setReportText(e.target.value)}
                placeholder="在此粘贴 Claude Code 生成的营养评估报告..."
                className="flex-1 min-h-[200px] p-4 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-green-500 focus:border-green-500 transition font-mono text-sm mb-4"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
                <button
                  onClick={saveAssessmentToNeon}
                  disabled={isSaving}
                  className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isSaving ? "保存中..." : "保存到 Neon"}
                </button>
                <button
                  onClick={fetchAssessmentHistory}
                  disabled={isLoadingHistory}
                  className="px-4 py-2 bg-gray-700 text-white font-semibold rounded-md hover:bg-gray-800 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isLoadingHistory ? "加载中..." : "加载历史记录"}
                </button>
                <button
                  onClick={generatePatientMaterials}
                  disabled={isGeneratingMaterials}
                  className="sm:col-span-2 px-4 py-2 bg-purple-600 text-white font-semibold rounded-md hover:bg-purple-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isGeneratingMaterials ? "生成中..." : "生成患者版材料包"}
                </button>
              </div>

              <div className="p-4 border border-gray-300 rounded-md bg-white shadow-sm min-h-[300px] mb-4">
                <ReportDisplay reportText={reportText} />
              </div>

              <div className="p-4 border border-gray-200 rounded-md bg-white">
                <h4 className="text-sm font-semibold text-gray-800 mb-3">历史评估记录（最近20条）</h4>

                {historyItems.length === 0 ? (
                  <p className="text-sm text-gray-500">暂无历史记录，点击“加载历史记录”获取。</p>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-auto">
                    {historyItems.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => applyHistoryRecord(item)}
                        className="w-full text-left border border-gray-200 rounded-md px-3 py-2 hover:bg-gray-50"
                      >
                        <p className="text-sm font-medium text-gray-800">
                          {new Date(item.createdAt).toLocaleString("zh-CN", { hour12: false })}
                        </p>
                        <p className="text-xs text-gray-600 mt-1">
                          诊断: {item.diagnoses.length > 0 ? item.diagnoses.join("、") : "未填写"}
                          {item.nrs2002Score !== null ? ` | NRS2002: ${item.nrs2002Score}` : ""}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-4 border border-gray-200 rounded-md bg-white mt-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-semibold text-gray-800">患者版材料包</h4>
                  <div className="flex gap-2">
                    <button
                      onClick={copyMaterialSection}
                      disabled={!activeMaterialSection}
                      className="px-3 py-1.5 text-xs bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      复制当前章节
                    </button>
                    <button
                      onClick={copyAllMaterials}
                      disabled={!materialPack}
                      className="px-3 py-1.5 text-xs bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      复制全部材料
                    </button>
                  </div>
                </div>

                {!materialPack ? (
                  <p className="text-sm text-gray-500">
                    点击“生成患者版材料包”后，这里会输出病历摘要、饮食计划、备餐清单、打卡和复诊计划。
                  </p>
                ) : (
                  <>
                    <p className="text-xs text-gray-500 mb-3">
                      患者：{materialPack.patientName} | 生成时间：
                      {new Date(materialPack.generatedAt).toLocaleString("zh-CN", { hour12: false })}
                    </p>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {materialPack.sections.map((section) => (
                        <button
                          key={section.id}
                          onClick={() => setActiveMaterialSectionId(section.id)}
                          className={`px-2.5 py-1.5 text-xs rounded-md border ${
                            section.id === activeMaterialSectionId
                              ? "bg-indigo-600 text-white border-indigo-600"
                              : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                          }`}
                        >
                          {section.title}
                        </button>
                      ))}
                    </div>

                    {activeMaterialSection && (
                      <div className="border border-gray-200 rounded-md p-3 bg-gray-50">
                        <h5 className="text-sm font-semibold text-gray-800 mb-2">{activeMaterialSection.title}</h5>
                        <div className="space-y-1.5">
                          {activeMaterialSection.lines.map((line, index) => (
                            <p key={`${activeMaterialSection.id}-${index}`} className="text-sm text-gray-700">
                              {index + 1}. {line}
                            </p>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
