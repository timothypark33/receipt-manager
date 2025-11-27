"use client";

import { ReceiptCard } from "./ReceiptCard";
import type { Receipt } from "@/src/hooks/api/useReceipts";

interface ReceiptGalleryProps {
  receipts: Receipt[];
  dragActive: boolean;
  onReceiptClick: (receipt: Receipt) => void;
  onDragEnter: (e: React.DragEvent) => void;
  onDragLeave: (e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
}

export function ReceiptGallery({
  receipts,
  dragActive,
  onReceiptClick,
  onDragEnter,
  onDragLeave,
  onDragOver,
  onDrop,
}: ReceiptGalleryProps) {
  return (
    <div
      onDragEnter={onDragEnter}
      onDragLeave={onDragLeave}
      onDragOver={onDragOver}
      onDrop={onDrop}
      className={`grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 ${
        dragActive ? "opacity-50" : ""
      }`}
    >
      {receipts.map((receipt) => (
        <ReceiptCard
          key={receipt.id}
          receipt={receipt}
          onClick={() => onReceiptClick(receipt)}
        />
      ))}
    </div>
  );
}



