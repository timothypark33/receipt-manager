"use client";

import { Label } from "@/src/components/ui";
import { useFormat } from "@/src/hooks/utils/useFormat";
import type { Receipt } from "@/src/hooks/api/useReceipts";

interface ReceiptDetailViewProps {
  receipt: Receipt;
}

export function ReceiptDetailView({ receipt }: ReceiptDetailViewProps) {
  const { formatAmount, formatDate, formatDateTime } = useFormat();

  return (
    <div className="space-y-4">
      <div>
        <Label>금액</Label>
        <p className="text-2xl font-bold text-accent">
          {formatAmount(receipt.total)}
        </p>
      </div>

      <div>
        <Label>결제일</Label>
        <p>{formatDate(receipt.paidAt)}</p>
      </div>

      {receipt.vendor && (
        <div>
          <Label>가맹점</Label>
          <p>{receipt.vendor.name}</p>
        </div>
      )}

      {/* 카테고리 (대분류 > 중분류 > 소분류) */}
      {(receipt.categoryMajor || receipt.category) && (
        <div>
          <Label>카테고리</Label>
          <p>
            {receipt.categoryMajor
              ? [receipt.categoryMajor, receipt.categoryMiddle, receipt.categoryMinor]
                  .filter(Boolean)
                  .join(" > ")
              : receipt.category?.name || "-"}
          </p>
        </div>
      )}

      {receipt.spender && (
        <div>
          <Label>지출자</Label>
          <p>{receipt.spender}</p>
        </div>
      )}

      {receipt.memo && (
        <div>
          <Label>용도</Label>
          <p>{receipt.memo}</p>
        </div>
      )}

      <div>
        <Label>수령 시각</Label>
        <p className="text-sm text-muted">
          {formatDateTime(receipt.createdAt)}
        </p>
      </div>

      <div>
        <Label>영수증 실제 유무</Label>
        <p>{receipt.hasPhysicalReceipt === 1 ? "있음" : "없음"}</p>
      </div>

      <div>
        <Label>유효한 영수증 유무</Label>
        <p>{receipt.isValidReceipt === 1 ? "유효함" : "유효하지 않음"}</p>
      </div>

      {receipt.tags.length > 0 && (
        <div>
          <Label>태그</Label>
          <div className="flex flex-wrap gap-2 mt-1">
            {receipt.tags.map((tag) => (
              <span
                key={tag.id}
                className="px-2 py-1 text-xs rounded"
                style={{
                  backgroundColor: tag.color || "#3b82f6",
                  color: "white",
                }}
              >
                {tag.name}
              </span>
            ))}
          </div>
        </div>
      )}

      <div>
        <Label>상태</Label>
        <p
          className={
            receipt.status === "parsed" ? "text-green-400" : "text-yellow-400"
          }
        >
          {receipt.status === "parsed" ? "처리 완료" : "검토 필요"}
        </p>
      </div>
    </div>
  );
}

