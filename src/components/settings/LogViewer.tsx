import { useState, useEffect } from "react";
import {
  FileText,
  Download,
  Trash2,
  RefreshCw,
  AlertCircle,
  Info,
  CheckCircle,
} from "lucide-react";
import { Modal } from "../common/Modal";
import { toast } from "../common/Toast";

interface LogEntry {
  id: string;
  level: "info" | "warn" | "error";
  message: string;
  timestamp: string;
  source: string;
}

const mockLogs: LogEntry[] = [
  {
    id: "1",
    level: "info",
    message: "应用启动成功",
    timestamp: new Date().toISOString(),
    source: "app",
  },
  {
    id: "2",
    level: "info",
    message: "数据库连接成功",
    timestamp: new Date(Date.now() - 1000 * 60).toISOString(),
    source: "database",
  },
  {
    id: "3",
    level: "warn",
    message: "Python 爬虫服务响应较慢",
    timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    source: "crawler",
  },
  {
    id: "4",
    level: "info",
    message: "笔记分析完成",
    timestamp: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
    source: "ai",
  },
  {
    id: "5",
    level: "error",
    message: "AI API 调用失败，请检查配置",
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    source: "ai",
  },
];

const levelIcons = {
  info: Info,
  warn: AlertCircle,
  error: AlertCircle,
};

const levelColors = {
  info: "text-blue-500 bg-blue-50",
  warn: "text-yellow-500 bg-yellow-50",
  error: "text-red-500 bg-red-50",
};

const levelLabels = {
  info: "信息",
  warn: "警告",
  error: "错误",
};

interface LogViewerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LogViewer({ isOpen, onClose }: LogViewerProps) {
  const [logs, setLogs] = useState<LogEntry[]>(mockLogs);
  const [filter, setFilter] = useState<"all" | "info" | "warn" | "error">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredLogs = logs.filter((log) => {
    if (filter !== "all" && log.level !== filter) return false;
    if (searchQuery && !log.message.toLowerCase().includes(searchQuery.toLowerCase()))
      return false;
    return true;
  });

  const handleClear = () => {
    if (confirm("确定要清空所有日志吗？")) {
      setLogs([]);
      toast.success("日志已清空");
    }
  };

  const handleExport = () => {
    const content = logs
      .map(
        (log) =>
          `[${log.timestamp}] [${log.level.toUpperCase()}] [${log.source}] ${log.message}`
      )
      .join("\n");

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `logs-${new Date().toISOString().split("T")[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);

    toast.success("日志已导出");
  };

  const handleRefresh = () => {
    toast.info("日志已刷新");
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="日志查看器"
      size="xl"
      footer={
        <div className="flex justify-between items-center w-full">
          <div className="text-sm text-gray-500">
            共 {filteredLogs.length} 条日志
          </div>
          <div className="flex gap-2">
            <button onClick={handleClear} className="btn-secondary">
              <Trash2 className="w-4 h-4 mr-2" />
              清空
            </button>
            <button onClick={handleExport} className="btn-primary">
              <Download className="w-4 h-4 mr-2" />
              导出
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        {/* 工具栏 */}
        <div className="flex items-center gap-4">
          {/* 级别筛选 */}
          <div className="flex bg-gray-100 rounded-lg p-1">
            {(["all", "info", "warn", "error"] as const).map((level) => (
              <button
                key={level}
                onClick={() => setFilter(level)}
                className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                  filter === level
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {level === "all" ? "全部" : levelLabels[level]}
              </button>
            ))}
          </div>

          {/* 搜索 */}
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索日志..."
            className="input flex-1"
          />

          {/* 刷新 */}
          <button
            onClick={handleRefresh}
            className="p-2 text-gray-500 hover:text-gray-700"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>

        {/* 日志列表 */}
        <div className="bg-gray-900 rounded-lg overflow-hidden">
          <div className="max-h-96 overflow-auto">
            {filteredLogs.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <FileText className="w-12 h-12 mx-auto mb-3" />
                <p>暂无日志</p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-gray-800 text-gray-400 sticky top-0">
                  <tr>
                    <th className="px-4 py-2 text-left">时间</th>
                    <th className="px-4 py-2 text-left">级别</th>
                    <th className="px-4 py-2 text-left">来源</th>
                    <th className="px-4 py-2 text-left">消息</th>
                  </tr>
                </thead>
                <tbody className="text-gray-300 divide-y divide-gray-800">
                  {filteredLogs.map((log) => {
                    const Icon = levelIcons[log.level];
                    return (
                      <tr key={log.id} className="hover:bg-gray-800/50">
                        <td className="px-4 py-2 font-mono text-xs">
                          {new Date(log.timestamp).toLocaleString()}
                        </td>
                        <td className="px-4 py-2">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs ${levelColors[log.level]}`}
                          >
                            <Icon className="w-3 h-3" />
                            {levelLabels[log.level]}
                          </span>
                        </td>
                        <td className="px-4 py-2">
                          <code className="text-xs bg-gray-800 px-1.5 py-0.5 rounded">
                            {log.source}
                          </code>
                        </td>
                        <td className="px-4 py-2">{log.message}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
