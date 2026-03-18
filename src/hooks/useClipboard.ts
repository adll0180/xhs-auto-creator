import { useState, useCallback } from "react";
import { toast } from "../components/common/Toast";

export function useClipboard() {
  const [isCopied, setIsCopied] = useState(false);

  const copy = useCallback(async (text: string, showToast = true) => {
    try {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
      if (showToast) {
        toast.success("已复制到剪贴板");
      }
      setTimeout(() => setIsCopied(false), 2000);
      return true;
    } catch (err) {
      if (showToast) {
        toast.error("复制失败，请手动复制");
      }
      return false;
    }
  }, []);

  return { copy, isCopied };
}
