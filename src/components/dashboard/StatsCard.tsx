import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react";
import { formatNumber } from "../../utils/format";

interface StatsCardProps {
  title: string;
  value: number;
  change?: number;
  changeLabel?: string;
  icon: LucideIcon;
  color?: "red" | "blue" | "green" | "purple" | "orange";
}

const colorClasses = {
  red: {
    bg: "bg-red-50",
    text: "text-red-600",
    icon: "text-red-500",
  },
  blue: {
    bg: "bg-blue-50",
    text: "text-blue-600",
    icon: "text-blue-500",
  },
  green: {
    bg: "bg-green-50",
    text: "text-green-600",
    icon: "text-green-500",
  },
  purple: {
    bg: "bg-purple-50",
    text: "text-purple-600",
    icon: "text-purple-500",
  },
  orange: {
    bg: "bg-orange-50",
    text: "text-orange-600",
    icon: "text-orange-500",
  },
};

export function StatsCard({
  title,
  value,
  change,
  changeLabel = "较上周",
  icon: Icon,
  color = "red",
}: StatsCardProps) {
  const colors = colorClasses[color];

  return (
    <div className="card p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className={`mt-2 text-3xl font-bold ${colors.text}`}>
            {formatNumber(value)}
          </p>
          {change !== undefined && (
            <div className="mt-2 flex items-center text-sm">
              {change >= 0 ? (
                <>
                  <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                  <span className="text-green-600">+{change}%</span>
                </>
              ) : (
                <>
                  <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
                  <span className="text-red-600">{change}%</span>
                </>
              )}
              <span className="text-gray-400 ml-1">{changeLabel}</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-xl ${colors.bg}`}>
          <Icon className={`w-6 h-6 ${colors.icon}`} />
        </div>
      </div>
    </div>
  );
}
