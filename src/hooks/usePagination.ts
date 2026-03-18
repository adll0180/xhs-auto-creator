import { useState, useMemo, useCallback } from "react";

interface UsePaginationOptions<T> {
  data: T[];
  pageSize?: number;
  initialPage?: number;
}

interface UsePaginationReturn<T> {
  currentPage: number;
  pageSize: number;
  totalPages: number;
  totalItems: number;
  currentData: T[];
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  nextPage: () => void;
  prevPage: () => void;
  goToFirstPage: () => void;
  goToLastPage: () => void;
  canGoNext: boolean;
  canGoPrev: boolean;
}

export function usePagination<T>({
  data,
  pageSize = 10,
  initialPage = 1,
}: UsePaginationOptions<T>): UsePaginationReturn<T> {
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [currentPageSize, setCurrentPageSize] = useState(pageSize);

  const totalItems = data.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / currentPageSize));

  // 确保当前页在有效范围内
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);

  const currentData = useMemo(() => {
    const start = (safeCurrentPage - 1) * currentPageSize;
    const end = start + currentPageSize;
    return data.slice(start, end);
  }, [data, safeCurrentPage, currentPageSize]);

  const setPage = useCallback(
    (page: number) => {
      const safePage = Math.min(Math.max(1, page), totalPages);
      setCurrentPage(safePage);
    },
    [totalPages]
  );

  const setPageSize = useCallback((size: number) => {
    setCurrentPageSize(Math.max(1, size));
    setCurrentPage(1); // 重置到第一页
  }, []);

  const nextPage = useCallback(() => {
    if (safeCurrentPage < totalPages) {
      setCurrentPage(safeCurrentPage + 1);
    }
  }, [safeCurrentPage, totalPages]);

  const prevPage = useCallback(() => {
    if (safeCurrentPage > 1) {
      setCurrentPage(safeCurrentPage - 1);
    }
  }, [safeCurrentPage]);

  const goToFirstPage = useCallback(() => {
    setCurrentPage(1);
  }, []);

  const goToLastPage = useCallback(() => {
    setCurrentPage(totalPages);
  }, [totalPages]);

  return {
    currentPage: safeCurrentPage,
    pageSize: currentPageSize,
    totalPages,
    totalItems,
    currentData,
    setPage,
    setPageSize,
    nextPage,
    prevPage,
    goToFirstPage,
    goToLastPage,
    canGoNext: safeCurrentPage < totalPages,
    canGoPrev: safeCurrentPage > 1,
  };
}

// 分页组件 props 生成器
export function usePaginationProps<T>(
  pagination: UsePaginationReturn<T>
) {
  return {
    currentPage: pagination.currentPage,
    totalPages: pagination.totalPages,
    totalItems: pagination.totalItems,
    pageSize: pagination.pageSize,
    onPageChange: pagination.setPage,
    onPageSizeChange: pagination.setPageSize,
    canGoNext: pagination.canGoNext,
    canGoPrev: pagination.canGoPrev,
    onNext: pagination.nextPage,
    onPrev: pagination.prevPage,
    onFirst: pagination.goToFirstPage,
    onLast: pagination.goToLastPage,
  };
}
