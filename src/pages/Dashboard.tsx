import { Sparkles, TrendingUp, MessageSquareWarning, FileText } from "lucide-react";
import { StatsCard, QuickActions, ActivityChart, TemplateLibrary } from "../components/dashboard";

export default function Dashboard() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">欢迎使用爆文助手</h1>
        <p className="mt-1 text-sm text-gray-500">AI驱动的小红书内容创作工具</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="已拆解爆款"
          value={12}
          change={25}
          icon={Sparkles}
          color="red"
        />
        <StatsCard
          title="生成笔记"
          value={48}
          change={12}
          icon={TrendingUp}
          color="blue"
        />
        <StatsCard
          title="差评分析"
          value={8}
          change={-5}
          icon={MessageSquareWarning}
          color="purple"
        />
        <StatsCard
          title="已发布"
          value={36}
          change={18}
          icon={FileText}
          color="green"
        />
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">快速开始</h2>
        <QuickActions />
      </div>

      {/* Activity Chart */}
      <div className="card">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900">本周活动</h3>
        </div>
        <div className="p-6">
          <ActivityChart />
        </div>
      </div>

      {/* Template Library */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">我的模板</h2>
        <TemplateLibrary />
      </div>
    </div>
  );
}
