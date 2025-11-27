"use client";

import { RefObject } from "react";
import { Button } from "@/src/components/ui";
import { ReceiptViewToggle, type ViewMode } from "./ReceiptViewToggle";

interface ReceiptsHeaderProps {
  total: number;
  fileInputRef: RefObject<HTMLInputElement | null>;
  uploading: boolean;
  onFileChange: (files: FileList | null) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
}

export function ReceiptsHeader({
  total,
  fileInputRef,
  uploading,
  onFileChange,
  viewMode,
  onViewModeChange,
}: ReceiptsHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <h1 className="text-2xl font-bold">영수증 갤러리</h1>
        <p className="text-muted text-sm mt-1">총 {total.toLocaleString()}개</p>
      </div>

      <div className="flex items-center gap-3">
        <ReceiptViewToggle
          viewMode={viewMode}
          onViewModeChange={onViewModeChange}
        />

        <Button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          isLoading={uploading}
        >
          <svg
            className="w-4 h-4 mr-2 inline"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
          영수증 추가
        </Button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => onFileChange(e.target.files)}
        className="hidden"
      />
    </div>
  );
}
