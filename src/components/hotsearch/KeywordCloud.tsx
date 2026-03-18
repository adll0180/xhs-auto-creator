import { useState } from "react";
import { EmptyState } from "../common/EmptyState";
import { Hash } from "lucide-react";

interface Keyword {
  word: string;
  count: number;
  trend: "up" | "down" | "stable";
}

interface KeywordCloudProps {
  keywords?: Keyword[];
  onSelect?: (keyword: string) => void;
  selectedKeywords?: string[];
}

const defaultKeywords: Keyword[] = [
  { word: "春季护肤", count: 98234, trend: "up" },
  { word: "减脂餐", count: 87652, trend: "up" },
  { word: "早八妆容", count: 76543, trend: "down" },
  { word: "通勤穿搭", count: 65432, trend: "up" },
  { word: "平价好物", count: 54321, trend: "stable" },
  { word: "美妆教程", count: 48765, trend: "up" },
  { word: "健身打卡", count: 43210, trend: "up" },
  { word: "旅行攻略", count: 39876, trend: "down" },
  { word: "家居改造", count: 34567, trend: "stable" },
  { word: "美食探店", count: 32345, trend: "up" },
  { word: "读书笔记", count: 28765, trend: "up" },
  { word: "宠物日常", count: 25432, trend: "stable" },
];

export function KeywordCloud({
  keywords = defaultKeywords,
  onSelect,
  selectedKeywords = [],
}: KeywordCloudProps) {
  if (keywords.length === 0) {
    return (
      <EmptyState
        icon={<Hash className="w-12 h-12" />}
        title="暂无热搜数据"
        description="点击刷新获取最新热搜"
      />
    );
  }

  // 计算字体大小
  const maxCount = Math.max(...keywords.map((k) => k.count));
  const minCount = Math.min(...keywords.map((k) => k.count));

  const getFontSize = (count: number) => {
    const minSize = 12;
    const maxSize = 24;
    if (maxCount === minCount) return minSize;
    return (
      minSize + ((count - minCount) / (maxCount - minCount)) * (maxSize - minSize)
    );
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "up":
        return "🔥";
      case "down":
        return "📉";
      default:
        return "➡️";
    }
  };

  return (
    <div className="flex flex-wrap gap-3 justify-center p-4">
      {keywords.map((keyword) => {
        const isSelected = selectedKeywords.includes(keyword.word);
        return (
          <button
            key={keyword.word}
            onClick={() => onSelect?.(keyword.word)}
            className={`px-3 py-1.5 rounded-full transition-all duration-200 ${
              isSelected
                ? "bg-[#ff2442] text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
            style={{ fontSize: `${getFontSize(keyword.count)}px` }}
            title={`热度: ${keyword.count.toLocaleString()}`}
          >
            <span className="mr-1">{getTrendIcon(keyword.trend)}</span>
            {keyword.word}
          </button>
        );
      })}
    </div>
  );
}

// 简洁版本的词云
export function KeywordCloudCompact({
  keywords = defaultKeywords.slice(0, 6),
  onSelect,
}: {
  keywords?: Keyword[];
  onSelect?: (keyword: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {keywords.map((keyword) => (
        <button
          key={keyword.word}
          onClick={() => onSelect?.(keyword.word)}
          className="px-3 py-1.5 bg-white border border-gray-200 rounded-full text-sm text-gray-700 hover:border-[#ff2442] hover:text-[#ff2442] transition-colors"
        >
          #{keyword.word}
        </button>
      ))}
    </div>
  );
}
