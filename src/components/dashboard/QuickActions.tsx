import {
  Sparkles,
  TrendingUp,
  MessageSquareWarning,
  FileText,
  Wand2,
  Clock,
  Image,
  Settings,
} from "lucide-react";

interface QuickAction {
  name: string;
  description: string;
  icon: React.ElementType;
  color: string;
  href: string;
}

const actions: QuickAction[] = [
  {
    name: "拆解爆款",
    description: "分析热门笔记生成模板",
    icon: Sparkles,
    color: "bg-pink-500",
    href: "/analyzer",
  },
  {
    name: "蹭热点",
    description: "基于热搜生成内容",
    icon: TrendingUp,
    color: "bg-orange-500",
    href: "/hot-search",
  },
  {
    name: "差评转化",
    description: "痛点转卖点生成笔记",
    icon: MessageSquareWarning,
    color: "bg-purple-500",
    href: "/reviews",
  },
  {
    name: "笔记管理",
    description: "查看和管理草稿",
    icon: FileText,
    color: "bg-blue-500",
    href: "/notes",
  },
  {
    name: "AI生图",
    description: "生成小红书风格图片",
    icon: Image,
    color: "bg-green-500",
    href: "#",
  },
  {
    name: "定时发布",
    description: "设置自动发布时间",
    icon: Clock,
    color: "bg-yellow-500",
    href: "/notes",
  },
];

export function QuickActions() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {actions.map((action) => (
        <a
          key={action.name}
          href={action.href}
          className="card p-4 hover:shadow-lg transition-all group text-center"
        >
          <div
            className={`w-12 h-12 ${action.color} rounded-xl flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform`}
          >
            <action.icon className="w-6 h-6 text-white" />
          </div>
          <h3 className="font-semibold text-gray-900 text-sm">{action.name}</h3>
          <p className="mt-1 text-xs text-gray-500">{action.description}</p>
        </a>
      ))}
    </div>
  );
}
