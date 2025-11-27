"use client";

import { useState, useRef, useCallback } from "react";
import { useReceipts } from "@/src/hooks/api/useReceipts";
import { useModal } from "@/src/hooks/ui/useModal";
import { useUploadReceiptsMutation } from "@/src/features/receipts/mutations";
import { useUpdateReceiptMutation } from "@/src/features/receipts/mutations";
import {
  ReceiptsHeader,
  ReceiptUploadArea,
  ReceiptGallery,
  ReceiptEditableTable,
  ReceiptPagination,
  ReceiptDetailModal,
  type ViewMode,
} from "@/src/components/features/receipts";
import { Button } from "@/src/components/ui";
import type { Receipt } from "@/src/hooks/api/useReceipts";

// 로딩 스켈레톤 컴포넌트
function ReceiptsLoading() {
  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="h-8 w-48 bg-muted animate-pulse rounded" />
        <div className="flex gap-3">
          <div className="h-10 w-24 bg-muted animate-pulse rounded" />
          <div className="h-10 w-32 bg-muted animate-pulse rounded" />
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {Array.from({ length: 10 }).map((_, i) => (
          <div
            key={i}
            className="aspect-3/4 bg-muted animate-pulse rounded-xl"
          />
        ))}
      </div>
    </div>
  );
}

// 메인 콘텐츠 (useSuspenseQuery 사용)
function ReceiptsContent() {
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [isTableEditMode, setIsTableEditMode] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);
  const [pendingUpdates, setPendingUpdates] = useState<
    Map<string, { receiptId: number; field: string; value: string | number | boolean }>
  >(new Map());
  const fileInputRef = useRef<HTMLInputElement>(null);
  const detailModal = useModal();

  // useQuery 기반 훅 사용
  const { receipts, pagination, loading, refetch } = useReceipts({
    page,
    limit: 20,
  });

  // 파일 업로드 mutation
  const uploadMutation = useUploadReceiptsMutation({
    onSuccess: (message) => {
      alert(message);
    },
    onError: (error) => {
      alert(error.message || "업로드 중 오류가 발생했습니다");
    },
  });

  // 영수증 수정 mutation
  const updateMutation = useUpdateReceiptMutation({
    onSuccess: () => {
      // 성공 시 조용히 처리 (bulk 업데이트에서 마지막에만 알림)
    },
    onError: (error) => {
      alert(error.message || "수정 중 오류가 발생했습니다");
    },
  });

  // 파일 업로드 처리
  const handleUpload = (files: FileList | File[]) => {
    if (!files || files.length === 0) return;
    uploadMutation.mutate(files);
  };

  // 드래그 앤 드롭 핸들러
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleUpload(e.dataTransfer.files);
    }
  };

  const handleReceiptClick = (receipt: Receipt) => {
    setSelectedReceipt(receipt);
    detailModal.open();
  };

  const handleCloseModal = () => {
    detailModal.close();
    setSelectedReceipt(null);
  };

  const handleFileChange = (files: FileList | null) => {
    if (files) {
      handleUpload(files);
    }
  };

  // 단일 셀 업데이트 (로컬 상태에 저장)
  const handleCellUpdate = useCallback(
    (receiptId: number, field: string, value: string | number | boolean) => {
      const key = `${receiptId}-${field}`;
      setPendingUpdates((prev) => {
        const next = new Map(prev);
        next.set(key, { receiptId, field, value });
        return next;
      });
    },
    []
  );

  // 다중 셀 업데이트 (복사/붙여넣기)
  const handleBulkUpdate = useCallback(
    (updates: Array<{ receiptId: number; field: string; value: string | number | boolean }>) => {
      setPendingUpdates((prev) => {
        const next = new Map(prev);
        updates.forEach((update) => {
          const key = `${update.receiptId}-${update.field}`;
          next.set(key, update);
        });
        return next;
      });
    },
    []
  );

  // 변경사항 저장
  const handleSaveChanges = async () => {
    if (pendingUpdates.size === 0) {
      alert("변경된 내용이 없습니다.");
      return;
    }

    // API에서 지원하는 필드만 필터링
    const supportedFields = [
      "total",
      "spender",
      "memo",
      "status",
      "hasPhysicalReceipt",
      "isValidReceipt",
    ];

    // receiptId별로 업데이트 그룹화
    const updatesByReceipt = new Map<number, Record<string, string | number | boolean>>();
    const unsupportedFields: string[] = [];

    pendingUpdates.forEach((update) => {
      // 지원하지 않는 필드 체크
      if (!supportedFields.includes(update.field)) {
        if (!unsupportedFields.includes(update.field)) {
          unsupportedFields.push(update.field);
        }
        return;
      }

      if (!updatesByReceipt.has(update.receiptId)) {
        updatesByReceipt.set(update.receiptId, {});
      }
      const receipt = updatesByReceipt.get(update.receiptId)!;
      receipt[update.field] = update.value;
    });

    // 지원하지 않는 필드가 있으면 경고
    if (unsupportedFields.length > 0) {
      console.warn("지원하지 않는 필드:", unsupportedFields);
    }

    if (updatesByReceipt.size === 0) {
      alert("저장 가능한 변경사항이 없습니다.\n(가맹점, 카테고리는 상세 모달에서 수정해주세요)");
      return;
    }

    // 순차적으로 업데이트 실행 (mutation 충돌 방지)
    let successCount = 0;
    let errorCount = 0;

    for (const [receiptId, fields] of updatesByReceipt) {
      try {
        await new Promise<void>((resolve) => {
          updateMutation.mutate(
            { id: receiptId, ...fields },
            {
              onSuccess: () => {
                successCount++;
                resolve();
              },
              onError: (error) => {
                errorCount++;
                console.error(`영수증 ${receiptId} 수정 실패:`, error);
                resolve(); // 에러가 나도 계속 진행
              },
            }
          );
        });
      } catch (error) {
        errorCount++;
        console.error(`영수증 ${receiptId} 수정 실패:`, error);
      }
    }

    setPendingUpdates(new Map());
    setIsTableEditMode(false);
    await refetch();

    if (errorCount > 0) {
      alert(`${successCount}개 성공, ${errorCount}개 실패`);
    } else {
      alert(`${successCount}개의 영수증이 수정되었습니다.`);
    }
  };

  // 변경사항 취소
  const handleCancelChanges = () => {
    setPendingUpdates(new Map());
    setIsTableEditMode(false);
  };

  // 로컬 수정사항이 반영된 receipts
  const displayReceipts = receipts.map((receipt) => {
    const updates: Record<string, string | number | boolean> = {};
    pendingUpdates.forEach((update) => {
      if (update.receiptId === receipt.id) {
        updates[update.field] = update.value;
      }
    });

    if (Object.keys(updates).length === 0) return receipt;

    return {
      ...receipt,
      ...updates,
      // vendor, category는 name 필드 업데이트
      vendor: updates.vendorName
        ? { ...receipt.vendor, name: updates.vendorName as string }
        : receipt.vendor,
      category: updates.categoryName
        ? { ...receipt.category, name: updates.categoryName as string }
        : receipt.category,
    } as Receipt;
  });

  // 로딩 중
  if (loading) {
    return <ReceiptsLoading />;
  }

  return (
    <div className="max-w-7xl mx-auto">
      <ReceiptsHeader
        total={pagination.total}
        fileInputRef={fileInputRef}
        uploading={uploadMutation.isPending}
        onFileChange={handleFileChange}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {/* 테이블 수정 모드 컨트롤 */}
      {viewMode === "table" && (
        <div className="flex items-center justify-between mb-4 p-3 bg-card border border-border rounded-lg">
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isTableEditMode}
                onChange={(e) => {
                  if (!e.target.checked && pendingUpdates.size > 0) {
                    if (!confirm("저장하지 않은 변경사항이 있습니다. 취소하시겠습니까?")) {
                      return;
                    }
                    setPendingUpdates(new Map());
                  }
                  setIsTableEditMode(e.target.checked);
                }}
                className="w-4 h-4 accent-accent"
              />
              <span className="text-sm font-medium">수정 모드</span>
            </label>
            {isTableEditMode && (
              <span className="text-xs text-muted">
                셀을 더블클릭하여 편집 | {typeof navigator !== "undefined" && /Mac/i.test(navigator.userAgent) ? "⌘" : "Ctrl"}+클릭으로 다중선택 | {typeof navigator !== "undefined" && /Mac/i.test(navigator.userAgent) ? "⌘" : "Ctrl"}+C/V 복사/붙여넣기
              </span>
            )}
          </div>

          {isTableEditMode && (
            <div className="flex items-center gap-2">
              {pendingUpdates.size > 0 && (
                <span className="text-sm text-accent font-medium">
                  {pendingUpdates.size}개 변경됨
                </span>
              )}
              <Button
                variant="secondary"
                onClick={handleCancelChanges}
                disabled={updateMutation.isPending}
              >
                취소
              </Button>
              <Button
                onClick={handleSaveChanges}
                disabled={pendingUpdates.size === 0 || updateMutation.isPending}
                isLoading={updateMutation.isPending}
              >
                저장
              </Button>
            </div>
          )}
        </div>
      )}

      {/* 드래그 앤 드롭 영역 (영수증 없을 때) */}
      {receipts.length === 0 && (
        <ReceiptUploadArea
          dragActive={dragActive}
          fileInputRef={fileInputRef}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        />
      )}

      {/* 그리드 뷰 */}
      {receipts.length > 0 && viewMode === "grid" && (
        <ReceiptGallery
          receipts={receipts}
          dragActive={dragActive}
          onReceiptClick={handleReceiptClick}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        />
      )}

      {/* 테이블 뷰 (수정 가능) */}
      {receipts.length > 0 && viewMode === "table" && (
        <ReceiptEditableTable
          receipts={displayReceipts}
          isEditMode={isTableEditMode}
          onReceiptClick={handleReceiptClick}
          onCellUpdate={handleCellUpdate}
          onBulkUpdate={handleBulkUpdate}
        />
      )}

      {/* 페이지네이션 */}
      {receipts.length > 0 && (
        <ReceiptPagination
          currentPage={page}
          totalPages={pagination.totalPages}
          onPageChange={setPage}
        />
      )}

      {/* 상세 모달 */}
      <ReceiptDetailModal
        receipt={selectedReceipt}
        isOpen={detailModal.isOpen}
        onClose={handleCloseModal}
        onSave={(updatedReceipt) => {
          setSelectedReceipt(updatedReceipt);
          refetch();
        }}
        onLinkTransaction={() => {
          console.log("거래 연결 클릭");
        }}
      />
    </div>
  );
}

// 페이지 컴포넌트
export default function ReceiptsPage() {
  return <ReceiptsContent />;
}
