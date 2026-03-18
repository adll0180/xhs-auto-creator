import { useMemo } from "react";

interface ActivityData {
  date: string;
  published: number;
  generated: number;
  views: number;
}

interface ActivityChartProps {
  data?: ActivityData[];
  days?: number;
}

export function ActivityChart({ data = [], days = 7 }: ActivityChartProps) {
  // 生成模拟数据
  const chartData = useMemo(() => {
    if (data.length > 0) return data;

    const result = [];
    const today = new Date();

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);

      result.push({
        date: `${date.getMonth() + 1}/${date.getDate()}`,
        published: Math.floor(Math.random() * 5),
        generated: Math.floor(Math.random() * 10),
        views: Math.floor(Math.random() * 1000),
      });
    }

    return result;
  }, [data, days]);

  const maxValue = Math.max(
    ...chartData.map((d) => Math.max(d.published, d.generated))
  );

  return (
    <div className="space-y-4">
      {/* 图例 */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-[#ff2442] rounded-full" />
          <span className="text-sm text-gray-600">发布笔记</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-blue-500 rounded-full" />
          <span className="text-sm text-gray-600">生成笔记</span>
        </div>
      </div>

      {/* 柱状图 */}
      <div className="flex items-end gap-2 h-48">
        {chartData.map((item, index) => (
          <div key={index} className="flex-1 flex flex-col items-center gap-2">
            {/* 柱子容器 */}
            <div className="w-full flex items-end gap-1 h-36">
              {/* 发布数量 */}
              <div
                className="flex-1 bg-[#ff2442] rounded-t transition-all duration-500"
                style={{
                  height: maxValue > 0 ? `${(item.published / maxValue) * 100}%` : "0%",
                  minHeight: item.published > 0 ? "4px" : "0",
                }}
                title={`发布: ${item.published}`}
              />
              {/* 生成数量 */}
              <div
                className="flex-1 bg-blue-500 rounded-t transition-all duration-500"
                style={{
                  height: maxValue > 0 ? `${(item.generated / maxValue) * 100}%` : "0%",
                  minHeight: item.generated > 0 ? "4px" : "0",
                }}
                title={`生成: ${item.generated}`}
              />
            </div>
            {/* 日期标签 */}
            <span className="text-xs text-gray-400">{item.date}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
