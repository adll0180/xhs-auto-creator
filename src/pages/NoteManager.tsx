import { useState } from "react";
import { FileText, Edit3, Send, Trash2, Calendar, Clock, Plus } from "lucide-react";
import { NoteEditor, SchedulePublishModal } from "../components/note";
import { toast } from "../components/common/Toast";
import { EmptyState } from "../components/common/EmptyState";

const tabs = [
  { id: "draft", name: "草稿箱", count: 2 },
  { id: "scheduled", name: "定时发布", count: 1 },
  { id: "published", name: "已发布", count: 5 },
];

// 模拟笔记数据
const mockNotes = [
  {
    id: 1,
    title: "春季护肤必看！这3个步骤让你素颜也发光",
    content: "姐妹们！春天到了，皮肤开始闹小情绪了吗？\n\n今天分享我的春季护肤秘籍...",
    status: "draft",
    createdAt: "2024-03-15",
    cover: null,
    likes: 0,
  },
  {
    id: 2,
    title: "减脂餐不重样！一周食谱安排好了",
    content: "想要减肥的姐妹们看过来！\n\n这是我整理的一周减脂餐食谱...",
    status: "draft",
    createdAt: "2024-03-14",
    cover: null,
    likes: 0,
  },
  {
    id: 3,
    title: "早八人5分钟快速出门妆",
    content: "每天早上时间不够用？\n\n这个快速妆容让你美美的出门...",
    status: "scheduled",
    scheduledAt: "2024-03-16 20:00",
    createdAt: "2024-03-15",
    cover: null,
    likes: 0,
  },
];

export default function NoteManager() {
  const [activeTab, setActiveTab] = useState("draft");
  const [editorOpen, setEditorOpen] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [selectedNote, setSelectedNote] = useState<typeof mockNotes[0] | null>(null);

  const filteredNotes = mockNotes.filter((note) => note.status === activeTab);

  const handleEdit = (note: typeof mockNotes[0]) => {
    setSelectedNote(note);
    setEditorOpen(true);
  };

  const handleSchedule = (note: typeof mockNotes[0]) => {
    setSelectedNote(note);
    setScheduleOpen(true);
  };

  const handleDelete = (id: number) => {
    toast.success("笔记已删除");
  };

  const handleSave = (data: {
    title: string;
    content: string;
    tags: string[];
    images: string[];
  }) => {
    toast.success("笔记已保存");
    setEditorOpen(false);
  };

  const handleScheduleConfirm = (date: Date) => {
    toast.success(`已设置定时发布：${date.toLocaleString()}`);
    setScheduleOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">笔记管理</h1>
          <p className="mt-1 text-sm text-gray-500">
            管理生成的笔记，支持编辑、定时发布和查看发布历史
          </p>
        </div>
        <button
          onClick={() => {
            setSelectedNote(null);
            setEditorOpen(true);
          }}
          className="btn-primary"
        >
          <Plus className="w-4 h-4 mr-2" />
          新建笔记
        </button>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${
                activeTab === tab.id
                  ? "border-[#ff2442] text-[#ff2442]"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              {tab.id === "draft" && <Edit3 className="w-4 h-4" />}
              {tab.id === "scheduled" && <Calendar className="w-4 h-4" />}
              {tab.id === "published" && <Send className="w-4 h-4" />}
              {tab.name}
              <span
                className={`ml-2 py-0.5 px-2 rounded-full text-xs ${
                  activeTab === tab.id
                    ? "bg-[#ff2442]/10 text-[#ff2442]"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </nav>
      </div>

      {/* Notes Grid */}
      {filteredNotes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredNotes.map((note) => (
            <div key={note.id} className="card group">
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-gray-900 line-clamp-2">
                    {note.title}
                  </h3>
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                    <button
                      onClick={() => handleEdit(note)}
                      className="p-1 text-gray-400 hover:text-blue-500"
                      title="编辑"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    {note.status !== "scheduled" && (
                      <button
                        onClick={() => handleSchedule(note)}
                        className="p-1 text-gray-400 hover:text-green-500"
                        title="定时发布"
                      >
                        <Clock className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(note.id)}
                      className="p-1 text-gray-400 hover:text-red-500"
                      title="删除"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <p className="text-sm text-gray-500 line-clamp-2 mb-3">
                  {note.content}
                </p>

                <div className="flex items-center justify-between text-xs text-gray-400">
                  <span>创建于 {note.createdAt}</span>
                  {note.status === "scheduled" && note.scheduledAt && (
                    <span className="text-[#ff2442]">
                      <Clock className="w-3 h-3 inline mr-1" />
                      {note.scheduledAt}
                    </span>
                  )}
                </div>
              </div>

              {/* 操作按钮 */}
              <div className="px-4 py-3 border-t border-gray-100 bg-gray-50 flex gap-2">
                <button
                  onClick={() => handleEdit(note)}
                  className="flex-1 btn-secondary text-xs py-1.5"
                >
                  编辑
                </button>
                {note.status === "draft" && (
                  <button className="flex-1 btn-primary text-xs py-1.5">
                    发布
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<FileText className="w-16 h-16" />}
          title={
            activeTab === "draft"
              ? "暂无草稿"
              : activeTab === "scheduled"
              ? "暂无定时任务"
              : "暂无已发布笔记"
          }
          description={
            activeTab === "draft"
              ? "使用爆款拆解或热点生成功能创建笔记"
              : activeTab === "scheduled"
              ? "设置定时发布时间，系统将自动发布"
              : "已发布的笔记将显示在这里"
          }
          action={
            <div className="flex justify-center gap-3">
              <a href="/analyzer" className="btn-primary">
                去拆解爆款
              </a>
              <a href="/hot-search" className="btn-secondary">
                蹭热点生成
              </a>
            </div>
          }
        />
      )}

      {/* Note Editor Modal */}
      <NoteEditor
        isOpen={editorOpen}
        onClose={() => setEditorOpen(false)}
        initialData={selectedNote ? {
          title: selectedNote.title,
          content: selectedNote.content,
          tags: [],
          images: [],
        } : undefined}
        onSave={handleSave}
      />

      {/* Schedule Modal */}
      {selectedNote && (
        <SchedulePublishModal
          isOpen={scheduleOpen}
          onClose={() => setScheduleOpen(false)}
          noteTitle={selectedNote.title}
          onSchedule={handleScheduleConfirm}
        />
      )}
    </div>
  );
}
