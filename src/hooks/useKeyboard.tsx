import { useEffect, useCallback } from "react";

type KeyHandler = (event: KeyboardEvent) => void;

interface KeyBinding {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  meta?: boolean;
  handler: KeyHandler;
}

export function useKeyboard(bindings: KeyBinding[]) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      for (const binding of bindings) {
        const keyMatch = event.key.toLowerCase() === binding.key.toLowerCase();
        const ctrlMatch = binding.ctrl ? event.ctrlKey : true;
        const shiftMatch = binding.shift ? event.shiftKey : true;
        const altMatch = binding.alt ? event.altKey : true;
        const metaMatch = binding.meta ? event.metaKey : true;

        if (keyMatch && ctrlMatch && shiftMatch && altMatch && metaMatch) {
          event.preventDefault();
          binding.handler(event);
          break;
        }
      }
    },
    [bindings]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);
}

// 预设快捷键
interface ShortcutDef {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  meta?: boolean;
  description: string;
}

export const defaultShortcuts: Record<string, ShortcutDef> = {
  newNote: { key: "n", ctrl: true, description: "新建笔记" },
  save: { key: "s", ctrl: true, description: "保存" },
  search: { key: "k", ctrl: true, description: "搜索" },
  close: { key: "Escape", description: "关闭/取消" },
  analyze: { key: "a", ctrl: true, shift: true, description: "拆解笔记" },
  generate: { key: "g", ctrl: true, shift: true, description: "生成笔记" },
  publish: { key: "p", ctrl: true, shift: true, description: "发布" },
  goToHome: { key: "1", ctrl: true, description: "首页" },
  goToAnalyzer: { key: "2", ctrl: true, description: "爆款拆解" },
  goToHotSearch: { key: "3", ctrl: true, description: "热点生成" },
  goToReviews: { key: "4", ctrl: true, description: "差评转化" },
  goToNotes: { key: "5", ctrl: true, description: "笔记管理" },
  goToSettings: { key: "6", ctrl: true, description: "设置" },
};

interface ShortcutHelpProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ShortcutHelp({ isOpen, onClose }: ShortcutHelpProps) {
  if (!isOpen) return null;

  const shortcuts = Object.entries(defaultShortcuts).map(([name, config]) => ({
    name: config.description,
    keys: [
      config.ctrl && "Ctrl",
      config.shift && "Shift",
      config.alt && "Alt",
      config.meta && "⌘",
      config.key,
    ]
      .filter(Boolean)
      .join(" + "),
  }));

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-xl max-w-lg w-full mx-4 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-lg font-semibold">键盘快捷键</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>
        <div className="p-6 max-h-96 overflow-auto">
          <div className="grid grid-cols-2 gap-4">
            {shortcuts.map((shortcut) => (
              <div key={shortcut.name} className="flex items-center justify-between">
                <span className="text-gray-600">{shortcut.name}</span>
                <kbd className="px-2 py-1 bg-gray-100 rounded text-sm font-mono">
                  {shortcut.keys}
                </kbd>
              </div>
            ))}
          </div>
        </div>
        <div className="px-6 py-4 bg-gray-50 text-sm text-gray-500">
          按 Esc 关闭此窗口
        </div>
      </div>
    </div>
  );
}
