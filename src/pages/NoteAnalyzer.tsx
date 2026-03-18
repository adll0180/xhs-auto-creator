import { useState } from "react";
import { Link2, Sparkles, Loader2, Save, Wand2, CheckCircle, AlertCircle, Copy } from "lucide-react";
import { useClipboard } from "../hooks/useClipboard";
import { toast } from "../components/common/Toast";
import { isValidXHSUrl, extractNoteId } from "../utils/format";
import { invoke } from "@tauri-apps/api/tauri";

export default function NoteAnalyzer() {
  const [url, setUrl] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<null | {
    title: string;
    author: string;
    stats: { likes: number; collects: number; comments: number };
    analysis: {
      titleFormula: string;
      contentStructure: string;
      hookPoints: string[];
      visualStyle: string;
    };
  }>(null);
  const [apiKey, setApiKey] = useState("");
  const { copy } = useClipboard();

  const handleAnalyze = async () => {
    if (!url.trim()) {
      toast.error("请输入笔记链接");
      return;
    }

    if (!isValidXHSUrl(url)) {
      toast.error("请输入有效的小红书链接");
      return;
    }

    const noteId = extractNoteId(url);
    if (!noteId) {
      toast.error("无法识别笔记ID，请检查链接格式");
      return;
    }

    setIsAnalyzing(true);
    toast.info("正在抓取笔记内容，请稍候...");

    try {
      // 调用 Rust 后端进行抓取
      const result: any = await invoke("analyze_note", {
        request: { url: url.trim(), cookie: null, api_key: apiKey || null },
      });

      console.log("分析结果:", result);

      if (result.success && result.data) {
        const data = result.data;
        setAnalysisResult({
          title: data.title,
          author: data.author,
          stats: data.stats,
          analysis: {
            titleFormula: data.title_formula,
            contentStructure: data.content_structure,
            hookPoints: data.hook_points,
            visualStyle: data.visual_style,
          },
        });
        toast.success("分析完成！");
      } else {
        toast.error(result.error || "分析失败");
      }
    } catch (error: any) {
      console.error("分析错误:", error);
      toast.error(error.toString() || "分析失败，请检查链接是否有效");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGenerate = () => {
    // TODO: 基于模板生成新笔记
    toast.info("生成新笔记功能开发中...");
  };

  const handleSaveTemplate = () => {
    toast.success("模板已保存！");
  };

  const copyToClipboard = (text: string, label: string) => {
    copy(text);
    toast.success(`${label}已复制`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">爆款笔记拆解</h1>
        <p className="mt-1 text-sm text-gray-500">输入小红书笔记链接，AI自动分析爆点并生成可复用模板</p>
      </div>

      {/* URL Input */}
      <div className="card p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            小红书笔记链接
          </label>
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://www.xiaohongshu.com/explore/..."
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
                  <Sparkles className="w-4 h-4 mr-2" />
                  开始拆解
                </>
              )}
            </button>
          </div>
        </div>

        {/* API Key 输入（可选） */}
        <div className="border-t pt-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            通义千问 API Key（可选）
          </label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="输入 API Key 以启用 AI 分析（或在设置中配置）"
            className="input"
          />
          <p className="mt-1 text-xs text-gray-500">
            也可在 <a href="#/settings" className="text-[#ff2442] hover:underline">设置 → AI服务配置</a> 中永久保存
          </p>
        </div>
      </div>

      {/* Analysis Result */}
      {analysisResult && (
        <div className="space-y-6">
          {/* Basic Info */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">笔记信息</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-medium text-gray-500">标题</label>
                <p className="mt-1 text-gray-900">{analysisResult.title}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">作者</label>
                <p className="mt-1 text-gray-900">{analysisResult.author}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">互动数据</label>
                <div className="mt-1 flex gap-4 text-sm">
                  <span className="text-[#ff2442]">❤ {analysisResult.stats.likes}</span>
                  <span className="text-yellow-500">⭐ {analysisResult.stats.collects}</span>
                  <span className="text-blue-500">💬 {analysisResult.stats.comments}</span>
                </div>
              </div>
            </div>
          </div>

          {/* AI Analysis */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">AI爆点分析</h3>
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-4 group">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">标题公式</label>
                  <button
                    onClick={() => copyToClipboard(analysisResult.analysis.titleFormula, "标题公式")}
                    className="text-gray-400 hover:text-[#ff2442] opacity-0 group-hover:opacity-100 transition-opacity"
                    title="复制"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-gray-900">{analysisResult.analysis.titleFormula}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 group">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">内容结构</label>
                  <button
                    onClick={() => copyToClipboard(analysisResult.analysis.contentStructure, "内容结构")}
                    className="text-gray-400 hover:text-[#ff2442] opacity-0 group-hover:opacity-100 transition-opacity"
                    title="复制"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-gray-900">{analysisResult.analysis.contentStructure}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <label className="text-sm font-medium text-gray-700 block mb-2">钩子设计</label>
                <div className="flex flex-wrap gap-2">
                  {analysisResult.analysis.hookPoints.map((point, index) => (
                    <button
                      key={index}
                      onClick={() => copyToClipboard(point, "钩子")}
                      className="px-3 py-1 bg-[#ff2442]/10 text-[#ff2442] rounded-full text-sm hover:bg-[#ff2442]/20 transition-colors cursor-pointer"
                      title="点击复制"
                    >
                      {point}
                    </button>
                  ))}
                </div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 group">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">视觉风格</label>
                  <button
                    onClick={() => copyToClipboard(analysisResult.analysis.visualStyle, "视觉风格")}
                    className="text-gray-400 hover:text-[#ff2442] opacity-0 group-hover:opacity-100 transition-opacity"
                    title="复制"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-gray-900">{analysisResult.analysis.visualStyle}</p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button onClick={handleSaveTemplate} className="btn-secondary">
              <Save className="w-4 h-4 mr-2" />
              保存为模板
            </button>
            <button onClick={handleGenerate} className="btn-primary">
              <Wand2 className="w-4 h-4 mr-2" />
              基于模板生成
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
