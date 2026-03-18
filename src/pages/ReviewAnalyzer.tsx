import { useState } from "react";
import { Link2, MessageSquareWarning, Loader2, Tag, Lightbulb, PenTool, Copy, Send } from "lucide-react";
import { toast } from "../components/common/Toast";
import { useClipboard } from "../hooks/useClipboard";
import { isValidXHSUrl } from "../utils/format";

export default function ReviewAnalyzer() {
  const [url, setUrl] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<null | {
    totalReviews: number;
    negativeRate: number;
    painPoints: { keyword: string; count: number }[];
    sellingPoints: string[];
    generatedNote: string;
  }>(null);
  const { copy } = useClipboard();

  const handleAnalyze = async () => {
    if (!url.trim()) {
      toast.error("请输入笔记或商品链接");
      return;
    }

    if (!isValidXHSUrl(url)) {
      toast.error("请输入有效的小红书链接");
      return;
    }

    setIsAnalyzing(true);
    toast.info("正在抓取评论数据，请稍候...");

    try {
      // TODO: 调用后端抓取评论并分析
      await new Promise((resolve) => setTimeout(resolve, 2000));

      setAnalysisResult({
        totalReviews: 1523,
        negativeRate: 23.5,
        painPoints: [
          { keyword: "价格贵", count: 89 },
          { keyword: "发货慢", count: 56 },
          { keyword: "效果不好", count: 45 },
          { keyword: "包装简陋", count: 32 },
        ],
        sellingPoints: [
          "性价比之选，学生党也能轻松入手",
          "顺丰包邮，48小时内极速发货",
          "7天见效，无效全额退款",
          "精美礼盒包装，送礼自用两相宜",
        ],
        generatedNote: "姐妹们！这款真的是我挖到的宝藏！之前看到很多姐妹说价格贵，但算下来每天不到一杯奶茶钱，效果真的绝了！而且顺丰第二天就到了，包装也超精美～",
      });
      toast.success("评论分析完成！");
    } catch (error) {
      toast.error("分析失败，请检查链接是否有效");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCopyNote = () => {
    if (analysisResult?.generatedNote) {
      copy(analysisResult.generatedNote);
    }
  };

  const handlePublish = () => {
    toast.info("发布功能开发中...");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">差评转化</h1>
        <p className="mt-1 text-sm text-gray-500">
          抓取评论区差评，AI提取痛点并转化为带货卖点
        </p>
      </div>

      {/* URL Input */}
      <div className="card p-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          小红书笔记或商品链接
        </label>
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://www.xiaohongshu.com/explore/... 或商品链接"
              className="input pl-10"
            />
          </div>
          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing || !url.trim()}
            className="btn-primary disabled:opacity-50"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                分析中...
              </>
            ) : (
              <>
                <MessageSquareWarning className="w-4 h-4 mr-2" />
                分析差评
              </>
            )}
          </button>
        </div>
      </div>

      {/* Analysis Result */}
      {analysisResult && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-6">
            {/* Stats */}
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                评论分析概况
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <div className="text-3xl font-bold text-gray-900">
                    {analysisResult.totalReviews.toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-500 mt-1">总评论数</div>
                </div>
                <div className="bg-red-50 rounded-lg p-4 text-center">
                  <div className="text-3xl font-bold text-red-600">
                    {analysisResult.negativeRate}%
                  </div>
                  <div className="text-sm text-red-500 mt-1">负面评价率</div>
                </div>
              </div>
            </div>

            {/* Pain Points */}
            <div className="card p-6">
              <div className="flex items-center gap-2 mb-4">
                <Tag className="w-5 h-5 text-red-500" />
                <h3 className="text-lg font-semibold text-gray-900">
                  高频痛点关键词
                </h3>
              </div>
              <div className="space-y-3">
                {analysisResult.painPoints.map((point, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gray-700">
                          {point.keyword}
                        </span>
                        <span className="text-sm text-gray-500">
                          {point.count}次提及
                        </span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2">
                        <div
                          className="bg-red-500 h-2 rounded-full"
                          style={{
                            width: `${(point.count / analysisResult.painPoints[0].count) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Selling Points */}
            <div className="card p-6">
              <div className="flex items-center gap-2 mb-4">
                <Lightbulb className="w-5 h-5 text-yellow-500" />
                <h3 className="text-lg font-semibold text-gray-900">
                  转化的卖点
                </h3>
              </div>
              <div className="space-y-3">
                {analysisResult.sellingPoints.map((point, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 bg-green-50 rounded-lg p-3"
                  >
                    <span className="w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center text-sm flex-shrink-0">
                      {index + 1}
                    </span>
                    <p className="text-gray-700 text-sm">{point}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Generated Note */}
            <div className="card p-6">
              <div className="flex items-center gap-2 mb-4">
                <PenTool className="w-5 h-5 text-[#ff2442]" />
                <h3 className="text-lg font-semibold text-gray-900">
                  生成的带货笔记
                </h3>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-gray-800 leading-relaxed">
                  {analysisResult.generatedNote}
                </p>
              </div>
              <div className="mt-4 flex gap-2">
                <button onClick={handleCopyNote} className="btn-primary flex-1">
                  <Copy className="w-4 h-4 mr-2" />
                  复制文案
                </button>
                <button onClick={handlePublish} className="btn-secondary">
                  <Send className="w-4 h-4 mr-2" />
                  去发布
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
