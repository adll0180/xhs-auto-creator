import { useState } from "react";
import { EmptyState } from "../common/EmptyState";
import { LayoutTemplate, Wand2, Trash2, Copy } from "lucide-react";
import { toast } from "../common/Toast";

interface TemplateItem {
  id: number;
  title: string;
  formula: string;
  usage: number;
  lastUsed?: string;
}

interface TemplateLibraryProps {
  onSelect?: (template: TemplateItem) => void;
}

export function TemplateLibrary({ onSelect }: TemplateLibraryProps) {
  const [templates, setTemplates] = useState<TemplateItem[]>([
    {
      id: 1,
      title: "数字+痛点+解决方案",
      formula: "{数字}个{痛点}，{解决方案}让你{效果}",
      usage: 15,
      lastUsed: "2024-03-15",
    },
    {
      id: 2,
      title: "对比反差型",
      formula: "别人{做法A}，我{做法B}，结果{效果}",
      usage: 8,
      lastUsed: "2024-03-14",
    },
    {
      id: 3,
      title: "揭秘型",
      formula: "揭秘{领域}的{秘密}，原来{真相}",
      usage: 23,
      lastUsed: "2024-03-10",
    },
  ]);

  const handleUse = (template: TemplateItem) => {
    onSelect?.(template);
    toast.success(`已选择模板：${template.title}`);
  };

  const handleDelete = (id: number) => {
    setTemplates(templates.filter((t) => t.id !== id));
    toast.success("模板已删除");
  };

  const handleDuplicate = (template: TemplateItem) => {
    const newTemplate = {
      ...template,
      id: Date.now(),
      title: `${template.title} (复制)`,
      usage: 0,
    };
    setTemplates([newTemplate, ...templates]);
    toast.success("模板已复制");
  };

  if (templates.length === 0) {
    return (
      <EmptyState
        icon={<LayoutTemplate className="w-12 h-12" />}
        title="暂无模板"
        description="拆解爆款笔记后会自动生成模板"
        action={
          <button className="btn-primary">
            <Wand2 className="w-4 h-4 mr-2" />
            去拆解笔记
          </button>
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {templates.map((template) => (
        <div key={template.id} className="card p-4 group">
          <div className="flex items-start justify-between mb-3">
            <h4 className="font-semibold text-gray-900">{template.title}</h4>
            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
              <button
                onClick={() => handleDuplicate(template)}
                className="p-1 text-gray-400 hover:text-blue-500"
                title="复制"
              >
                <Copy className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(template.id)}
                className="p-1 text-gray-400 hover:text-red-500"
                title="删除"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-3 mb-3">
            <code className="text-sm text-gray-700">{template.formula}</code>
          </div>

          <div className="flex items-center justify-between">
            <div className="text-xs text-gray-500">
              使用 {template.usage} 次
              {template.lastUsed && (
                <span className="ml-2">· 上次 {template.lastUsed}</span>
              )}
            </div>
            <button
              onClick={() => handleUse(template)}
              className="btn-primary text-xs py-1.5"
            >
              <Wand2 className="w-3 h-3 mr-1" />
              使用
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
