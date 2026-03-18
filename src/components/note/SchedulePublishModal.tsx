import { useState } from "react";
import { Calendar, Clock, X } from "lucide-react";
import { Modal } from "../common/Modal";
import { toast } from "../common/Toast";

interface SchedulePublishModalProps {
  isOpen: boolean;
  onClose: () => void;
  noteTitle: string;
  onSchedule: (date: Date) => void;
}

export function SchedulePublishModal({
  isOpen,
  onClose,
  noteTitle,
  onSchedule,
}: SchedulePublishModalProps) {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  // 生成未来7天的日期选项
  const getDateOptions = () => {
    const options = [];
    const today = new Date();

    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);

      const dateStr = date.toISOString().split("T")[0];
      const label =
        i === 0
          ? "今天"
          : i === 1
          ? "明天"
          : `${date.getMonth() + 1}月${date.getDate()}日`;

      options.push({ value: dateStr, label });
    }

    return options;
  };

  // 生成时间选项（每小时一个）
  const getTimeOptions = () => {
    const options = [];
    const peakHours = [7, 12, 18, 20, 22]; // 热门发布时段

    for (let i = 6; i <= 23; i++) {
      const timeStr = `${i.toString().padStart(2, "0")}:00`;
      const isPeak = peakHours.includes(i);
      options.push({ value: timeStr, label: timeStr, isPeak });
    }

    return options;
  };

  const handleSubmit = () => {
    if (!date || !time) {
      toast.error("请选择日期和时间");
      return;
    }

    const scheduleDate = new Date(`${date}T${time}`);
    const now = new Date();

    if (scheduleDate <= now) {
      toast.error("请选择未来的时间");
      return;
    }

    onSchedule(scheduleDate);
    toast.success(`已设置定时发布：${date} ${time}`);
    onClose();
  };

  // 推荐时段
  const recommendedSlots = [
    { time: "07:00", label: "早安时段", desc: "上班路上刷手机" },
    { time: "12:00", label: "午休时段", desc: "饭后休闲时间" },
    { time: "18:00", label: "下班时段", desc: "通勤路上" },
    { time: "20:00", label: "晚间时段", desc: "晚饭后黄金时间", best: true },
    { time: "22:00", label: "睡前时段", desc: "躺床刷手机" },
  ];

  const handleQuickSelect = (timeStr: string) => {
    const today = new Date().toISOString().split("T")[0];
    setDate(today);
    setTime(timeStr);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="定时发布"
      size="md"
      footer={
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="btn-ghost">
            取消
          </button>
          <button onClick={handleSubmit} className="btn-primary">
            确认定时
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* 笔记信息 */}
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="text-sm text-gray-500">待发布笔记</div>
          <div className="font-medium text-gray-900 truncate">{noteTitle}</div>
        </div>

        {/* 推荐时段 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            推荐发布时段
          </label>
          <div className="grid grid-cols-1 gap-2">
            {recommendedSlots.map((slot) => (
              <button
                key={slot.time}
                onClick={() => handleQuickSelect(slot.time)}
                className={`flex items-center justify-between p-3 rounded-lg border transition-colors text-left ${
                  time === slot.time
                    ? "border-[#ff2442] bg-[#fff5f5]"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <div>
                    <div className="font-medium text-sm">
                      {slot.time} {slot.label}
                      {slot.best && (
                        <span className="ml-2 px-1.5 py-0.5 bg-[#ff2442] text-white text-[10px] rounded">
                          最佳
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-gray-500">{slot.desc}</div>
                  </div>
                </div>
                {time === slot.time && (
                  <div className="w-4 h-4 bg-[#ff2442] rounded-full flex items-center justify-center">
                    <div className="w-1.5 h-1.5 bg-white rounded-full" />
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* 自定义时间 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            自定义时间
          </label>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1">日期</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <select
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="input pl-10"
                >
                  <option value="">选择日期</option>
                  {getDateOptions().map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">时间</label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <select
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="input pl-10"
                >
                  <option value="">选择时间</option>
                  {getTimeOptions().map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label} {option.isPeak ? "🔥" : ""}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* 提示 */}
        <div className="text-xs text-gray-500 bg-blue-50 rounded-lg p-3">
          <strong>💡 小贴士：</strong>
          晚间 20:00-22:00 是用户活跃高峰，发布内容更容易获得曝光
        </div>
      </div>
    </Modal>
  );
}
