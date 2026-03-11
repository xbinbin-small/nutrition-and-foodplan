import React, { useMemo } from 'react';

interface ReportDisplayProps {
  reportText: string;
}

const ReportDisplay: React.FC<ReportDisplayProps> = ({ reportText }) => {
  const lines = useMemo(
    () => reportText.split(/\r?\n/),
    [reportText]
  );

  const isSectionHeading = (line: string) => {
    if (line.startsWith('##')) {
      return true;
    }

    return /^(营养诊断|主要营养问题|营养干预建议)/.test(line);
  };

  if (!reportText.trim()) {
    return (
      <div className="text-gray-500 text-center py-8">
        <p>评估报告将显示在这里</p>
        <p className="text-sm mt-2">在 Claude Code 中生成报告后，粘贴到上方文本框</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {lines.map((line, index) => {
        const trimmedLine = line.trim();

        if (!trimmedLine) {
          return <div key={index} className="h-2" />;
        }

        if (isSectionHeading(trimmedLine)) {
          return (
            <h2 key={index} className="text-xl font-bold text-gray-800 pt-4 pb-2 border-b">
              {trimmedLine.replace(/^#+\s*/, '')}
            </h2>
          );
        }

        if (trimmedLine.startsWith('**') && trimmedLine.endsWith('**')) {
          return (
            <h3 key={index} className="text-lg font-semibold text-gray-800 pt-3">
              {trimmedLine.replace(/\*\*/g, '')}
            </h3>
          );
        }

        if (trimmedLine.startsWith('- ') || trimmedLine.startsWith('• ')) {
          return (
            <p key={index} className="text-gray-700 pl-4">
              • {trimmedLine.slice(2)}
            </p>
          );
        }

        if (/^\d+\.\s/.test(trimmedLine)) {
          return (
            <p key={index} className="text-gray-700 pl-4">
              {trimmedLine}
            </p>
          );
        }

        return (
          <p key={index} className="text-gray-700">
            {line}
          </p>
        );
      })}
    </div>
  );
};

export default ReportDisplay;
