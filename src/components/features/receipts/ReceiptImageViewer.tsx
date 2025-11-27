"use client";

import Image from "next/image";

interface ReceiptImageViewerProps {
  filePath: string | null;
  receiptId: number;
}

export function ReceiptImageViewer({
  filePath,
  receiptId,
}: ReceiptImageViewerProps) {
  return (
    <div className="flex-1 bg-black relative min-h-[400px]">
      {filePath ? (
        <Image
          src={filePath}
          alt={`영수증 #${receiptId}`}
          fill
          className="object-contain"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <span className="text-muted">이미지 없음</span>
        </div>
      )}
    </div>
  );
}

