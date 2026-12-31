"use client";

/** Under a list that holds only the newest rows: how many more there are, and a button that brings the next ones. */
export function ShowMore({ shown, total, step = 50, what, onMore }: { shown: number; total: number; step?: number; what: string; onMore: () => void }) {
  if (total <= shown) return null;
  return (
    <button type="button" className="text-button homework-more" onClick={onMore}>
      Show {Math.min(step, total - shown)} more {what} ({total - shown} left)
    </button>
  );
}
