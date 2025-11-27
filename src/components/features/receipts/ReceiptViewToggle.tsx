"use client";

export type ViewMode = "grid" | "table";

interface ReceiptViewToggleProps {
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
}

export function ReceiptViewToggle({
  viewMode,
  onViewModeChange,
}: ReceiptViewToggleProps) {
  return (
    <div className="flex items-center gap-1 bg-card border border-border rounded-lg p-1">
      <button
        onClick={() => onViewModeChange("grid")}
        className={`p-2 rounded transition-colors ${
          viewMode === "grid"
            ? "bg-accent text-white"
            : "text-muted hover:text-foreground hover:bg-card-hover"
        }`}
        title="그리드 뷰"
      >
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
          />
        </svg>
      </button>
      <button
        onClick={() => onViewModeChange("table")}
        className={`p-2 rounded transition-colors ${
          viewMode === "table"
            ? "bg-accent text-white"
            : "text-muted hover:text-foreground hover:bg-card-hover"
        }`}
        title="테이블 뷰"
      >
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 6h16M4 10h16M4 14h16M4 18h16"
          />
        </svg>
      </button>
    </div>
  );
}

