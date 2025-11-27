"use client";

import { RefObject } from "react";
import { Button } from "@/src/components/ui";

interface ReceiptUploadAreaProps {
  dragActive: boolean;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onDragEnter: (e: React.DragEvent) => void;
  onDragLeave: (e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
}

export function ReceiptUploadArea({
  dragActive,
  fileInputRef,
  onDragEnter,
  onDragLeave,
  onDragOver,
  onDrop,
}: ReceiptUploadAreaProps) {
  return (
    <div
      onDragEnter={onDragEnter}
      onDragLeave={onDragLeave}
      onDragOver={onDragOver}
      onDrop={onDrop}
      className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors ${dragActive
          ? "border-accent bg-accent/10"
          : "border-border hover:border-border-hover"
        }`}
    >
      <svg
        className="w-16 h-16 mx-auto mb-4 text-muted"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
        />
      </svg>
      <p className="text-lg font-medium mb-2">영수증 이미지를 드래그하세요</p>
      <p className="text-muted text-sm mb-4">또는 클릭하여 파일 선택</p>
      <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>
        파일 선택
      </Button>
    </div>
  );
}

