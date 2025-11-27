"use client";

import { useState } from "react";
import { Modal } from "@/src/components/ui";
import { useUpdateReceiptMutation } from "@/src/features/receipts/mutations";
import { ReceiptImageViewer } from "./ReceiptImageViewer";
import { ReceiptModalHeader } from "./ReceiptModalHeader";
import { ReceiptDetailView } from "./ReceiptDetailView";
import { ReceiptDetailActions } from "./ReceiptDetailActions";
import { ReceiptEditForm, type ReceiptFormData } from "./ReceiptEditForm";
import type { Receipt } from "@/src/hooks/api/useReceipts";

interface ReceiptDetailModalProps {
  receipt: Receipt | null;
  isOpen: boolean;
  onClose: () => void;
  onSave?: (updatedReceipt: Receipt) => void;
  onLinkTransaction?: () => void;
}

export function ReceiptDetailModal({
  receipt,
  isOpen,
  onClose,
  onSave,
  onLinkTransaction,
}: ReceiptDetailModalProps) {
  const [isEditMode, setIsEditMode] = useState(false);

  // 영수증 수정 mutation
  const updateMutation = useUpdateReceiptMutation({
    onSuccess: (updatedReceipt) => {
      setIsEditMode(false);
      onSave?.(updatedReceipt);
      alert("저장되었습니다");
    },
    onError: (error) => {
      alert(error.message || "저장 중 오류가 발생했습니다");
    },
  });

  if (!receipt) return null;

  const handleSave = async (data: ReceiptFormData) => {
    updateMutation.mutate({
      id: receipt.id,
      ...data,
    });
  };

  const handleCancel = () => {
    setIsEditMode(false);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      className="max-w-4xl w-full max-h-[90vh] overflow-hidden flex"
    >
      {/* 이미지 영역 */}
      <ReceiptImageViewer filePath={receipt.filePath} receiptId={receipt.id} />

      {/* 정보 영역 */}
      <div className="w-80 p-6 overflow-y-auto">
        <ReceiptModalHeader
          title={isEditMode ? "영수증 수정" : "영수증 상세"}
          onClose={onClose}
          disabled={updateMutation.isPending}
        />

        {isEditMode ? (
          <ReceiptEditForm
            receipt={receipt}
            onSave={handleSave}
            onCancel={handleCancel}
            isLoading={updateMutation.isPending}
          />
        ) : (
          <>
            <ReceiptDetailView receipt={receipt} />
            <ReceiptDetailActions
              onEdit={() => setIsEditMode(true)}
              onLinkTransaction={onLinkTransaction}
            />
          </>
        )}
      </div>
    </Modal>
  );
}
