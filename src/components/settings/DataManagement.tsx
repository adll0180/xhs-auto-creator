import { useState } from "react";
import {
  Download,
  Upload,
  Trash2,
  AlertTriangle,
  FileJson,
  Database,
  CheckCircle,
} from "lucide-react";
import { Modal } from "../common/Modal";
import { toast } from "../common/Toast";

interface DataManagementProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DataManagement({ isOpen, onClose }: DataManagementProps) {
  const [importFile, setImportFile] = useState<File | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const handleExport = () => {
    // 模拟导出数据
    const data = {
      version: "0.1.0",
      exportDate: new Date().toISOString(),
      templates: [],
      notes: [],
      config: {},
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `xhs-backup-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);

    toast.success("数据已导出");
  };

  const handleImport = () => {
    if (!importFile) {
      toast.error("请选择文件");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        // 验证数据格式
        if (data.version && data.exportDate) {
          toast.success("数据导入成功");
          setImportFile(null);
        } else {
          toast.error("文件格式不正确");
        }
      } catch {
        toast.error("文件解析失败");
      }
    };
    reader.readAsText(importFile);
  };

  const handleClear = () => {
    // 模拟清空数据
    toast.success("所有数据已清空");
    setShowClearConfirm(false);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="数据管理"
      size="md"
    >
      <div className="space-y-6">
        {/* 导出数据 */}
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <Download className="w-5 h-5 text-green-600" />
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-gray-900">导出数据</h4>
              <p className="text-sm text-gray-500 mt-1">
                将所有笔记、模板和配置导出为 JSON 文件
              </p>
              <button
                onClick={handleExport}
                className="mt-3 btn-secondary text-sm"
              >
                <Download className="w-4 h-4 mr-2" />
                导出备份
              </button>
            </div>
          </div>
        </div>

        {/* 导入数据 */}
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Upload className="w-5 h-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-gray-900">导入数据</h4>
              <p className="text-sm text-gray-500 mt-1">
                从备份文件恢复数据
              </p>
              <div className="mt-3">
                <input
                  type="file"
                  accept=".json"
                  onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                  className="block w-full text-sm text-gray-500
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-full file:border-0
                    file:text-sm file:font-semibold
                    file:bg-blue-50 file:text-blue-700
                    hover:file:bg-blue-100"
                />
                {importFile && (
                  <button
                    onClick={handleImport}
                    className="mt-2 btn-primary text-sm"
                  >
                    导入
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 清空数据 */}
        <div className="bg-red-50 rounded-lg p-4 border border-red-100">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <Trash2 className="w-5 h-5 text-red-600" />
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-red-900">清空所有数据</h4>
              <p className="text-sm text-red-600 mt-1">
                此操作将删除所有笔记、模板和配置，不可恢复
              </p>
              {!showClearConfirm ? (
                <button
                  onClick={() => setShowClearConfirm(true)}
                  className="mt-3 btn-danger text-sm"
                >
                  清空数据
                </button>
              ) : (
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => setShowClearConfirm(false)}
                    className="btn-ghost text-sm"
                  >
                    取消
                  </button>
                  <button
                    onClick={handleClear}
                    className="btn-danger text-sm"
                  >
                    确认清空
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 存储统计 */}
        <div className="border-t pt-4">
          <h4 className="font-medium text-gray-900 mb-3">存储统计</h4>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-3 bg-gray-50 rounded-lg">
              <Database className="w-5 h-5 mx-auto mb-1 text-gray-400" />
              <div className="text-lg font-semibold">12</div>
              <div className="text-xs text-gray-500">笔记</div>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <FileJson className="w-5 h-5 mx-auto mb-1 text-gray-400" />
              <div className="text-lg font-semibold">5</div>
              <div className="text-xs text-gray-500">模板</div>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <CheckCircle className="w-5 h-5 mx-auto mb-1 text-gray-400" />
              <div className="text-lg font-semibold">8MB</div>
              <div className="text-xs text-gray-500">总大小</div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
