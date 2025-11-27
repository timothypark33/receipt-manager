"use client";

import { Button } from "@/src/components/ui";

interface ReceiptPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function ReceiptPagination({
  currentPage,
  totalPages,
  onPageChange,
}: ReceiptPaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-2 mt-8">
      <Button
        variant="secondary"
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
      >
        이전
      </Button>
      <span className="text-muted px-4">
        {currentPage} / {totalPages}
      </span>
      <Button
        variant="secondary"
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage === totalPages}
      >
        다음
      </Button>
    </div>
  );
}



