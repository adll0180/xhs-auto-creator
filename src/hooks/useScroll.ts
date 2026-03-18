import { useState, useEffect, useCallback, useRef } from "react";

// 监听滚动位置
export function useScrollPosition() {
  const [scrollPosition, setScrollPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleScroll = () => {
      setScrollPosition({
        x: window.scrollX || window.pageXOffset,
        y: window.scrollY || window.pageYOffset,
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); // 初始化

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return scrollPosition;
}

// 是否滚动到指定元素
export function useScrollIntoView<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  const scrollIntoView = useCallback((options?: ScrollIntoViewOptions) => {
    ref.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
      ...options,
    });
  }, []);

  return { ref, scrollIntoView };
}

// 无限滚动
interface UseInfiniteScrollOptions {
  threshold?: number;
  hasMore: boolean;
  onLoadMore: () => void;
  isLoading: boolean;
}

export function useInfiniteScroll({
  threshold = 100,
  hasMore,
  onLoadMore,
  isLoading,
}: UseInfiniteScrollOptions) {
  const observerRef = useRef<IntersectionObserver | null>(null);
  const targetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isLoading || !hasMore) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoading) {
          onLoadMore();
        }
      },
      { rootMargin: `${threshold}px` }
    );

    if (targetRef.current) {
      observerRef.current.observe(targetRef.current);
    }

    return () => observerRef.current?.disconnect();
  }, [hasMore, isLoading, onLoadMore, threshold]);

  return targetRef;
}

// 回到顶部
export function useScrollToTop(threshold: number = 300) {
  const [showScrollTop, setShowScrollTop] = useState(false);
  const { y } = useScrollPosition();

  useEffect(() => {
    setShowScrollTop(y > threshold);
  }, [y, threshold]);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return { showScrollTop, scrollToTop };
}

// 固定头部检测
export function useStickyHeader(threshold: number = 0) {
  const [isSticky, setIsSticky] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsSticky(window.scrollY > threshold);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, [threshold]);

  return isSticky;
}
