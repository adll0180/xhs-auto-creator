import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Sparkles,
  TrendingUp,
  MessageSquareWarning,
  FileText,
  Settings,
} from "lucide-react";

const navigation = [
  { name: "首页", href: "/", icon: LayoutDashboard },
  { name: "爆款拆解", href: "/analyzer", icon: Sparkles },
  { name: "热点生成", href: "/hot-search", icon: TrendingUp },
  { name: "差评转化", href: "/reviews", icon: MessageSquareWarning },
  { name: "笔记管理", href: "/notes", icon: FileText },
  { name: "设置", href: "/settings", icon: Settings },
];

export default function Sidebar() {
  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#ff2442] rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">小</span>
          </div>
          <span className="text-lg font-bold text-gray-900">爆文助手</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            className={({ isActive }) =>
              `sidebar-link ${
                isActive ? "sidebar-link-active" : "sidebar-link-inactive"
              }`
            }
          >
            <item.icon className="w-5 h-5 mr-3" />
            {item.name}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <div className="text-xs text-gray-500 text-center">
          小红书爆款笔记自动生成器 v0.1.0
        </div>
      </div>
    </div>
  );
}
