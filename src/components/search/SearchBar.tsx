import { useState, useCallback } from "react";
import { Search, X, Filter, SlidersHorizontal } from "lucide-react";
import { useDebounceAsync } from "../../hooks/useAsync";

interface SearchBarProps {
  onSearch: (query: string) => void;
  onFilter?: (filters: Record<string, any>) => void;
  placeholder?: string;
  showFilter?: boolean;
}

export function SearchBar({
  onSearch,
  onFilter,
  placeholder = "搜索...",
  showFilter = true,
}: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const debouncedSearch = useCallback(
    async (q: string) => { onSearch(q); return q; },
    [onSearch]
  );

  const { execute: search } = useDebounceAsync<string, [string]>(debouncedSearch, 300);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    search(value);
  };

  const handleClear = () => {
    setQuery("");
    onSearch("");
  };

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={query}
          onChange={handleChange}
          placeholder={placeholder}
          className="input pl-10 pr-10"
        />
        {query && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X className="w-4 h-4" />
          </button>
        )}
        {showFilter && (
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`absolute right-10 top-1/2 -translate-y-1/2 p-1 rounded ${
              showFilters ? "text-[#ff2442] bg-[#fff5f5]" : "text-gray-400 hover:text-gray-600"
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        )}
      </div>

      {showFilters && showFilter && (
        <div className="bg-gray-50 rounded-lg p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Filter className="w-4 h-4" />
            筛选条件
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <select className="input text-sm">
              <option value="">所有状态</option>
              <option value="draft">草稿</option>
              <option value="scheduled">定时</option>
              <option value="published">已发布</option>
            </select>
            <select className="input text-sm">
              <option value="">所有时间</option>
              <option value="today">今天</option>
              <option value="week">本周</option>
              <option value="month">本月</option>
            </select>
            <select className="input text-sm">
              <option value="">排序方式</option>
              <option value="newest">最新创建</option>
              <option value="oldest">最早创建</option>
              <option value="likes">点赞最多</option>
            </select>
          </div>
        </div>
      )}
    </div>
  );
}
