import { useState } from "react";
import {
  FileText,
  Sparkles,
  TrendingUp,
  MessageSquareWarning,
  Send,
  Clock,
  AlertCircle,
} from "lucide-react";
import { formatDate } from "../../utils/format";

interface Activity {
  id: string;
  type: "analyze" | "generate" | "publish" | "schedule" | "review" | "error";
  title: string;
  description: string;
  timestamp: string;
  status: "success" | "pending" | "error";
}

const mockActivities: Activity[] = [
  {
    id: "1",
    type: "analyze",
    title: "拆解爆款笔记",
    description: "分析了「春季护肤必看」笔记",
    timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    status: "success",
  },
  {
    id: "2",
    type: "generate",
    title: "生成笔记",
    description: "基于「减脂餐」热点生成笔记",
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    status: "success",
  },
  {
    id: "3",
    type: "schedule",
    title: "设置定时发布",
    description: "设置笔记在明天 20:00 发布",
    timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    status: "pending",
  },
  {
    id: "4",
    type: "publish",
    title: "发布笔记",
    description: "成功发布「早八人妆容」笔记",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    status: "success",
  },
  {
    id: "5",
    type: "review",
    title: "分析评论",
    description: "分析了商品评论并生成带货文案",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    status: "success",
  },
];

const activityIcons = {
  analyze: Sparkles,
  generate: FileText,
  publish: Send,
  schedule: Clock,
  review: MessageSquareWarning,
  error: AlertCircle,
};

const activityColors = {
  analyze: "bg-purple-100 text-purple-600",
  generate: "bg-blue-100 text-blue-600",
  publish: "bg-green-100 text-green-600",
  schedule: "bg-yellow-100 text-yellow-600",
  review: "bg-orange-100 text-orange-600",
  error: "bg-red-100 text-red-600",
};

const statusLabels = {
  success: "成功",
  pending: "进行中",
  error: "失败",
};

const statusColors = {
  success: "text-green-600 bg-green-50",
  pending: "text-yellow-600 bg-yellow-50",
  error: "text-red-600 bg-red-50",
};

interface ActivityLogProps {
  limit?: number;
  showAll?: boolean;
}

export function ActivityLog({ limit = 5, showAll = false }: ActivityLogProps) {
  const [activities, setActivities] = useState<Activity[]>(mockActivities);
  const displayActivities = showAll
    ? activities
    : activities.slice(0, limit);

  if (activities.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <Clock className="w-12 h-12 mx-auto mb-3 text-gray-300" />
        <p>暂无活动记录</p>
        <p className="text-sm mt-1">开始使用功能后将在此显示</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {displayActivities.map((activity) => {
        const Icon = activityIcons[activity.type];
        return (
          <div
            key={activity.id}
            className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                activityColors[activity.type]
              }`}
            >
              <Icon className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h4 className="font-medium text-gray-900">{activity.title}</h4>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    statusColors[activity.status]
                  }`}
                >
                  {statusLabels[activity.status]}
                </span>
              </div>
              <p className="text-sm text-gray-600 mt-1">
                {activity.description}
              </p>
              <p className="text-xs text-gray-400 mt-2">
                {formatDate(activity.timestamp)}
              </p>
            </div>
          </div>
        );
      })}

      {!showAll && activities.length > limit && (
        <button className="w-full py-2 text-sm text-gray-500 hover:text-gray-700">
          查看更多
        </button>
      )}
    </div>
  );
}
