import { useState } from "react";
import { ImagePlus, Wand2, Download, RefreshCw } from "lucide-react";
import { Modal } from "../common/Modal";
import { Loading } from "../common/Loading";
import { toast } from "../common/Toast";

interface ImageGeneratorProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate?: (imageUrl: string) => void;
}

const stylePresets = [
  { id: "xhs", name: "小红书风格", desc: "清新、生活化" },
  { id: "minimal", name: "极简风格", desc: "简洁、高级" },
  { id: "vintage", name: "复古风格", desc: "胶片、怀旧" },
  { id: "cute", name: "可爱风格", desc: "萌系、治愈" },
  { id: "luxury", name: "轻奢风格", desc: "高端、质感" },
];

export function ImageGenerator({
  isOpen,
  onClose,
  onGenerate,
}: ImageGeneratorProps) {
  const [prompt, setPrompt] = useState("");
  const [selectedStyle, setSelectedStyle] = useState("xhs");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error("请输入图片描述");
      return;
    }

    setIsGenerating(true);
    toast.info("AI正在生成图片，请稍候...");

    // 模拟生成
    setTimeout(() => {
      // 使用占位图片
      setGeneratedImage(
        `https://source.unsplash.com/random/400x400?${encodeURIComponent(
          prompt.slice(0, 20)
        )}`
      );
      setIsGenerating(false);
      toast.success("图片生成完成！");
    }, 3000);
  };

  const handleDownload = () => {
    if (generatedImage) {
      toast.success("图片已保存");
    }
  };

  const handleUse = () => {
    if (generatedImage) {
      onGenerate?.(generatedImage);
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="AI生图"
      size="lg"
      footer={
        generatedImage ? (
          <div className="flex justify-end gap-2">
            <button onClick={handleDownload} className="btn-secondary">
              <Download className="w-4 h-4 mr-2" />
              下载
            </button>
            <button onClick={handleUse} className="btn-primary">
              使用此图
            </button>
          </div>
        ) : null
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 左侧：输入区域 */}
        <div className="space-y-4">
          {/* 风格选择 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              选择风格
            </label>
            <div className="grid grid-cols-1 gap-2">
              {stylePresets.map((style) => (
                <button
                  key={style.id}
                  onClick={() => setSelectedStyle(style.id)}
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    selectedStyle === style.id
                      ? "border-[#ff2442] bg-[#fff5f5]"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="font-medium text-sm">{style.name}</div>
                  <div className="text-xs text-gray-500">{style.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* 描述输入 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              图片描述
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="描述你想要的图片内容..."
              rows={4}
              className="input resize-none"
            />
            <div className="mt-2 flex flex-wrap gap-2">
              {["产品展示", "美食特写", "生活场景", "穿搭展示"].map((tag) => (
                <button
                  key={tag}
                  onClick={() => setPrompt((prev) => prev + tag)}
                  className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full hover:bg-gray-200"
                >
                  +{tag}
                </button>
              ))}
            </div>
          </div>

          {/* 生成按钮 */}
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="w-full btn-primary py-3"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                生成中...
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4 mr-2" />
                生成图片
              </>
            )}
          </button>
        </div>

        {/* 右侧：预览区域 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            预览
          </label>
          <div className="aspect-square bg-gray-100 rounded-xl flex items-center justify-center overflow-hidden">
            {isGenerating ? (
              <Loading text="AI正在创作..." />
            ) : generatedImage ? (
              <img
                src={generatedImage}
                alt="Generated"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-center text-gray-400">
                <ImagePlus className="w-16 h-16 mx-auto mb-4" />
                <p>输入描述后点击生成</p>
                <p className="text-sm mt-1">支持小红书风格图片</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
