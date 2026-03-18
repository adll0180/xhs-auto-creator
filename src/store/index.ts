import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { NoteTemplate, HotSearch, GeneratedNote, ReviewAnalysis, UserConfig } from "../types";

// 应用状态 Store
interface AppState {
  // 用户配置
  userConfig: UserConfig | null;
  setUserConfig: (config: UserConfig) => void;

  // 数据列表
  templates: NoteTemplate[];
  addTemplate: (template: NoteTemplate) => void;
  removeTemplate: (id: number) => void;

  hotSearches: HotSearch[];
  setHotSearches: (searches: HotSearch[]) => void;

  generatedNotes: GeneratedNote[];
  addGeneratedNote: (note: GeneratedNote) => void;
  updateNoteStatus: (id: number, status: GeneratedNote["status"]) => void;
  removeGeneratedNote: (id: number) => void;

  reviewAnalyses: ReviewAnalysis[];
  addReviewAnalysis: (analysis: ReviewAnalysis) => void;

  // UI 状态
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;

  // 全局错误
  error: string | null;
  setError: (error: string | null) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // 用户配置
      userConfig: null,
      setUserConfig: (config) => set({ userConfig: config }),

      // 模板
      templates: [],
      addTemplate: (template) =>
        set((state) => ({ templates: [template, ...state.templates] })),
      removeTemplate: (id) =>
        set((state) => ({
          templates: state.templates.filter((t) => t.id !== id),
        })),

      // 热搜
      hotSearches: [],
      setHotSearches: (searches) => set({ hotSearches: searches }),

      // 生成的笔记
      generatedNotes: [],
      addGeneratedNote: (note) =>
        set((state) => ({ generatedNotes: [note, ...state.generatedNotes] })),
      updateNoteStatus: (id, status) =>
        set((state) => ({
          generatedNotes: state.generatedNotes.map((n) =>
            n.id === id ? { ...n, status } : n
          ),
        })),
      removeGeneratedNote: (id) =>
        set((state) => ({
          generatedNotes: state.generatedNotes.filter((n) => n.id !== id),
        })),

      // 差评分析
      reviewAnalyses: [],
      addReviewAnalysis: (analysis) =>
        set((state) => ({
          reviewAnalyses: [analysis, ...state.reviewAnalyses],
        })),

      // UI 状态
      isLoading: false,
      setIsLoading: (loading) => set({ isLoading: loading }),

      // 错误
      error: null,
      setError: (error) => set({ error }),
    }),
    {
      name: "xhs-auto-creator-storage",
      partialize: (state) => ({
        userConfig: state.userConfig,
        templates: state.templates,
        generatedNotes: state.generatedNotes,
        reviewAnalyses: state.reviewAnalyses,
      }),
    }
  )
);

// 当前分析状态 Store（临时状态，不需要持久化）
interface AnalysisState {
  currentUrl: string;
  setCurrentUrl: (url: string) => void;
  analysisProgress: number;
  setAnalysisProgress: (progress: number) => void;
  isAnalyzing: boolean;
  setIsAnalyzing: (analyzing: boolean) => void;
}

export const useAnalysisStore = create<AnalysisState>((set) => ({
  currentUrl: "",
  setCurrentUrl: (url) => set({ currentUrl: url }),
  analysisProgress: 0,
  setAnalysisProgress: (progress) => set({ analysisProgress: progress }),
  isAnalyzing: false,
  setIsAnalyzing: (analyzing) => set({ isAnalyzing: analyzing }),
}));

// 生成状态 Store
interface GenerationState {
  selectedKeywords: string[];
  toggleKeyword: (keyword: string) => void;
  clearKeywords: () => void;
  generationCount: number;
  setGenerationCount: (count: number) => void;
}

export const useGenerationStore = create<GenerationState>((set) => ({
  selectedKeywords: [],
  toggleKeyword: (keyword) =>
    set((state) => ({
      selectedKeywords: state.selectedKeywords.includes(keyword)
        ? state.selectedKeywords.filter((k) => k !== keyword)
        : [...state.selectedKeywords, keyword],
    })),
  clearKeywords: () => set({ selectedKeywords: [] }),
  generationCount: 1,
  setGenerationCount: (count) => set({ generationCount: count }),
}));
