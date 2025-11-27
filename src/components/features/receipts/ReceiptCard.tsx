"use client";

import Image from "next/image";
import type { Receipt } from "@/src/hooks/api/useReceipts";
import { useFormat } from "@/src/hooks/utils/useFormat";

interface ReceiptCardProps {
  receipt: Receipt;
  onClick: () => void;
}

export function ReceiptCard({ receipt, onClick }: ReceiptCardProps) {
  const { formatAmount, formatDate } = useFormat();

  return (
    <div
      onClick={onClick}
      className="group relative aspect-square bg-card border border-border rounded-lg overflow-hidden cursor-pointer hover:border-accent transition-all"
    >
      {/* 이미지 */}
      {receipt.filePath ? (
        <Image
          src={receipt.filePath}
          alt={`영수증 #${receipt.id}`}
          fill
          className="object-cover group-hover:scale-105 transition-transform"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-card-hover">
          <svg
            className="w-12 h-12 text-muted"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
        </div>
      )}

      {/* 오버레이 정보 */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="absolute bottom-0 left-0 right-0 p-3">
          <p className="text-white font-bold text-lg">{formatAmount(receipt.total)}</p>
          <p className="text-white/70 text-sm">{formatDate(receipt.paidAt)}</p>
          {receipt.vendor && (
            <p className="text-white/70 text-xs mt-1">{receipt.vendor.name}</p>
          )}
        </div>
      </div>

      {/* 상태 배지 */}
      {receipt.status === "pending" && (
        <div className="absolute top-2 right-2 px-2 py-1 bg-yellow-500/90 text-white text-xs rounded">
          검토 필요
        </div>
      )}
    </div>
  );
}



