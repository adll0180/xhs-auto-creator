import { useState } from "react";
import { TrendingUp, RefreshCw, Sparkles, Loader2 } from "lucide-react";

const industries = [
  { id: "beauty", name: "美妆护肤" },
  { id: "fashion", name: "穿搭时尚" },
  { id: "food", name: "美食探店" },
  { id: "travel", name: "旅行攻略" },
  { id: "home", name: "家居生活" },
  { id: "fitness", name: "健身运动" },
  { id: "pet", name: "宠物萌宠" },
  { id: "tech", name: "数码科技" },
];

export default function HotSearch() {
  const [selectedIndustry, setSelectedIndustry] = useState("beauty");
  const [isLoading, setIsLoading] = useState(false);
  const [hotSearches, setHotSearches] = useState([
    { rank: 1, keyword: "春季护肤", heat: 98234, trend: "up" },
    { rank: 2, keyword: "减脂餐", heat: 87652, trend: "up" },
    { rank: 3, keyword: "早八妆容", heat: 76543, trend: "down" },
    { rank: 4, keyword: "通勤穿搭", heat: 65432, trend: "up" },
    { rank: 5, keyword: "平价好物", heat: 54321, trend: "same" },
  ]);

  const handleRefresh = () => {
    setIsLoading(true);
    // TODO: 调用后端抓取热搜
    setTimeout(() => setIsLoading(false), 1500);
  };

  const handleGenerate = (keyword: string) => {
    // TODO: 调用AI生成笔记
    alert(`基于「${keyword}」生成笔记...`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">热点生成</h1>
        <p className="mt-1 text-sm text-gray-500">抓取小红书热门搜索，结合行业标签生成蹭热点内容</p>
      </div>

      {/* Industry Selector */}
      <div className="card p-6">
        <label className="block text-sm font-medium text-gray-700 mb-3">选择行业类目</label>
        <div className="flex flex-wrap gap-2">
          {industries.map((ind) => (
            <button
              key={ind.id}
              onClick={() => setSelectedIndustry(ind.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedIndustry === ind.id
                  ? "bg-[#ff2442] text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {ind.name}
            </button>
          ))}
        </div>
      </div>

      {/* Hot Search List */}
      <div className="card">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#ff2442]" />
            <h3 className="text-lg font-semibold text-gray-900">实时热搜榜</h3>
          </div>
          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className="btn-secondary text-sm"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
            刷新
          </button>
        </div>

        <div className="divide-y divide-gray-100">
          {hotSearches.map((item) => (
            <div key={item.rank} className="px-6 py-4 flex items-center gap-4 hover:bg-gray-50">
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm ${
                  item.rank <= 3
                    ? "bg-[#ff2442] text-white"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                {item.rank}
              </div>
              <div className="flex-1">
                <span className="font-medium text-gray-900">{item.keyword}</span>
                <span className="ml-3 text-sm text-gray-500">🔥 {item.heat.toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`text-sm ${
                    item.trend === "up"
                      ? "text-red-500"
                      : item.trend === "down"
                      ? "text-green-500"
                      : "text-gray-400"
                  }`}
                >
                  {item.trend === "up" ? "↑" : item.trend === "down" ? "↓" : "→"}
                </span>
                <button
                  onClick={() => handleGenerate(item.keyword)}
                  className="btn-primary text-sm py-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                  生成笔记
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Generated Content Preview */}
      <div className="card">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900">生成内容预览</h3>
        </div>
        <div className="p-6">
          <div className="text-center text-gray-500 py-12">
            <Sparkles className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p>点击热搜词旁的「生成笔记」按钮</p>
            <p className="text-sm mt-1">AI将结合热点生成小红书笔记内容</p>
          </div>
        </div>
      </div>
    </div>
  );
}
