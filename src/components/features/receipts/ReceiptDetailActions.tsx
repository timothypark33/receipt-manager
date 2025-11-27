"use client";

import { Button } from "@/src/components/ui";

interface ReceiptDetailActionsProps {
  onEdit: () => void;
  onLinkTransaction?: () => void;
}

export function ReceiptDetailActions({
  onEdit,
  onLinkTransaction,
}: ReceiptDetailActionsProps) {
  return (
    <div className="mt-6 pt-6 border-t border-border">
      <Button className="w-full mb-2" onClick={onEdit}>
        수정
      </Button>
      {onLinkTransaction && (
        <Button variant="secondary" className="w-full" onClick={onLinkTransaction}>
          거래 연결
        </Button>
      )}
    </div>
  );
}

