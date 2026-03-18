import { useState } from "react";
import { ImagePlus, X, Sparkles, Tags } from "lucide-react";
import { Modal } from "../common/Modal";
import { toast } from "../common/Toast";

interface NoteEditorProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: {
    title?: string;
    content?: string;
    tags?: string[];
    images?: string[];
  };
  onSave: (data: {
    title: string;
    content: string;
    tags: string[];
    images: string[];
  }) => void;
  onGenerate?: () => void;
}

export function NoteEditor({
  isOpen,
  onClose,
  initialData,
  onSave,
  onGenerate,
}: NoteEditorProps) {
  const [title, setTitle] = useState(initialData?.title || "");
  const [content, setContent] = useState(initialData?.content || "");
  const [tags, setTags] = useState<string[]>(initialData?.tags || []);
  const [tagInput, setTagInput] = useState("");
  const [images, setImages] = useState<string[]>(initialData?.images || []);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput("");
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddTag();
    }
  };

  const handleAddImage = () => {
    // TODO: 调用文件选择
    toast.info("图片选择功能开发中...");
  };

  const handleRemoveImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleGenerate = async () => {
    if (!title.trim() && !content.trim()) {
      toast.error("请先输入标题或内容");
      return;
    }
    setIsGenerating(true);
    toast.info("AI正在优化内容...");

    // 模拟AI生成
    setTimeout(() => {
      setContent((prev) => prev + "\n\n✨ AI优化后的内容更加吸引人~");
      setIsGenerating(false);
      toast.success("内容优化完成！");
    }, 1500);
  };

  const handleSave = () => {
    if (!title.trim()) {
      toast.error("请输入标题");
      return;
    }
    if (!content.trim()) {
      toast.error("请输入内容");
      return;
    }
    onSave({ title, content, tags, images });
    toast.success("保存成功！");
  };

  const wordCount = content.length;
  const maxWordCount = 1000;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="编辑笔记"
      size="lg"
      footer={
        <div className="flex justify-between items-center w-full">
          <span className="text-sm text-gray-500">
            {wordCount}/{maxWordCount} 字
          </span>
          <div className="flex gap-2">
            {onGenerate && (
              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="btn-secondary"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                {isGenerating ? "优化中..." : "AI优化"}
              </button>
            )}
            <button onClick={onClose} className="btn-ghost">
              取消
            </button>
            <button onClick={handleSave} className="btn-primary">
              保存
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        {/* 标题输入 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            标题
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="输入吸引人的标题..."
            className="input"
            maxLength={50}
          />
        </div>

        {/* 图片上传 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            图片 ({images.length}/9)
          </label>
          <div className="flex flex-wrap gap-2">
            {images.map((img, index) => (
              <div key={index} className="relative w-20 h-20">
                <img
                  src={img}
                  alt={`uploaded-${index}`}
                  className="w-full h-full object-cover rounded-lg"
                />
                <button
                  onClick={() => handleRemoveImage(index)}
                  className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            {images.length < 9 && (
              <button
                onClick={handleAddImage}
                className="w-20 h-20 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center text-gray-400 hover:border-[#ff2442] hover:text-[#ff2442] transition-colors"
              >
                <ImagePlus className="w-6 h-6 mb-1" />
                <span className="text-xs">添加</span>
              </button>
            )}
          </div>
        </div>

        {/* 内容编辑 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            正文内容
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="分享你的故事..."
            rows={8}
            className="input resize-none"
            maxLength={maxWordCount}
          />
        </div>

        {/* 标签输入 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Tags className="w-4 h-4 inline mr-1" />
            标签
          </label>
          <div className="flex flex-wrap gap-2 mb-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center px-2 py-1 bg-[#ff2442]/10 text-[#ff2442] rounded-full text-sm"
              >
                #{tag}
                <button
                  onClick={() => handleRemoveTag(tag)}
                  className="ml-1 hover:text-red-600"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="输入标签按回车添加..."
            className="input"
          />
        </div>
      </div>
    </Modal>
  );
}
