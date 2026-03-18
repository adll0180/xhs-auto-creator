import { useState } from "react";
import { CheckSquare, Trash2, Send, Calendar, Download, X } from "lucide-react";
import { Modal } from "../common/Modal";
import { toast } from "../common/Toast";

interface BatchOperationsProps {
  isOpen: boolean;
  onClose: () => void;
  selectedIds: number[];
  onSelectAll: () => void;
  onClearSelection: () => void;
  onDelete: (ids: number[]) => void;
  onPublish: (ids: number[]) => void;
  onSchedule: (ids: number[], date: Date) => void;
  onExport: (ids: number[]) => void;
}

export function BatchOperations({
  isOpen,
  onClose,
  selectedIds,
  onSelectAll,
  onClearSelection,
  onDelete,
  onPublish,
  onSchedule,
  onExport,
}: BatchOperationsProps) {
  const [action, setAction] = useState<string | null>(null);
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleTime, setScheduleTime] = useState("");

  const handleDelete = () => {
    if (confirm(`确定要删除选中的 ${selectedIds.length} 个笔记吗？`)) {
      onDelete(selectedIds);
      toast.success(`已删除 ${selectedIds.length} 个笔记`);
      onClose();
    }
  };

  const handlePublish = () => {
    onPublish(selectedIds);
    toast.success(`已发布 ${selectedIds.length} 个笔记`);
    onClose();
  };

  const handleSchedule = () => {
    if (!scheduleDate || !scheduleTime) {
      toast.error("请选择日期和时间");
      return;
    }
    const date = new Date(`${scheduleDate}T${scheduleTime}`);
    onSchedule(selectedIds, date);
    toast.success(`已设置定时发布`);
    onClose();
  };

  const handleExport = () => {
    onExport(selectedIds);
    toast.success(`已导出 ${selectedIds.length} 个笔记`);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="批量操作"
      size="md"
    >
      <div className="space-y-4">
        <div className="bg-blue-50 rounded-lg p-4">
          <p className="text-sm text-blue-800">
            已选择 <strong>{selectedIds.length}</strong> 个笔记
          </p>
        </div>

        {!action ? (
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setAction("publish")}
              className="p-4 border border-gray-200 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors text-left"
            >
              <Send className="w-6 h-6 text-green-500 mb-2" />
              <div className="font-medium">立即发布</div>
              <div className="text-xs text-gray-500">发布到小红书</div>
            </button>

            <button
              onClick={() => setAction("schedule")}
              className="p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors text-left"
            >
              <Calendar className="w-6 h-6 text-blue-500 mb-2" />
              <div className="font-medium">定时发布</div>
              <div className="text-xs text-gray-500">设置发布时间</div>
            </button>

            <button
              onClick={() => setAction("export")}
              className="p-4 border border-gray-200 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-colors text-left"
            >
              <Download className="w-6 h-6 text-purple-500 mb-2" />
              <div className="font-medium">导出</div>
              <div className="text-xs text-gray-500">导出为文件</div>
            </button>

            <button
              onClick={() => setAction("delete")}
              className="p-4 border border-gray-200 rounded-lg hover:border-red-500 hover:bg-red-50 transition-colors text-left"
            >
              <Trash2 className="w-6 h-6 text-red-500 mb-2" />
              <div className="font-medium">删除</div>
              <div className="text-xs text-gray-500">永久删除</div>
            </button>
          </div>
        ) : action === "schedule" ? (
          <div className="space-y-4">
            <button
              onClick={() => setAction(null)}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              ← 返回
            </button>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  日期
                </label>
                <input
                  type="date"
                  value={scheduleDate}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  className="input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  时间
                </label>
                <input
                  type="time"
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                  className="input"
                />
              </div>
            </div>
            <button onClick={handleSchedule} className="w-full btn-primary">
              确认定时发布
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <button
              onClick={() => setAction(null)}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              ← 返回
            </button>
            <p className="text-gray-600">
              {action === "publish" && "确定要立即发布选中的笔记吗？"}
              {action === "export" && "确定要导出选中的笔记吗？"}
              {action === "delete" && "确定要删除选中的笔记吗？此操作不可恢复。"}
            </p>
            <div className="flex gap-2">
              <button onClick={() => setAction(null)} className="flex-1 btn-ghost">
                取消
              </button>
              <button
                onClick={
                  action === "publish"
                    ? handlePublish
                    : action === "export"
                    ? handleExport
                    : handleDelete
                }
                className={action === "delete" ? "flex-1 btn-danger" : "flex-1 btn-primary"}
              >
                确认
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

interface SelectionBarProps {
  selectedCount: number;
  totalCount: number;
  onSelectAll: () => void;
  onClearSelection: () => void;
  onBatchAction: () => void;
}

export function SelectionBar({
  selectedCount,
  totalCount,
  onSelectAll,
  onClearSelection,
  onBatchAction,
}: SelectionBarProps) {
  if (selectedCount === 0) return null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-white shadow-lg rounded-full px-6 py-3 flex items-center gap-4 z-40 border border-gray-200">
      <div className="flex items-center gap-2">
        <CheckSquare className="w-5 h-5 text-[#ff2442]" />
        <span className="font-medium">
          已选择 {selectedCount} 个
        </span>
      </div>
      <div className="h-4 w-px bg-gray-200" />
      <button
        onClick={onSelectAll}
        className="text-sm text-gray-600 hover:text-gray-900"
      >
        全选 ({totalCount})
      </button>
      <button
        onClick={onClearSelection}
        className="text-sm text-gray-600 hover:text-gray-900"
      >
        取消选择
      </button>
      <div className="h-4 w-px bg-gray-200" />
      <button
        onClick={onBatchAction}
        className="btn-primary text-sm py-1.5"
      >
        批量操作
      </button>
    </div>
  );
}
