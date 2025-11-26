"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";

interface Receipt {
  id: number;
  total: number;
  currency: string;
  paidAt: string;
  memo: string | null;
  status: string;
  filePath: string | null;
  thumbnailPath: string | null;
  vendor: { id: number; name: string } | null;
  category: { id: number; name: string } | null;
  tags: { id: number; name: string; color: string }[];
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export default function ReceiptsPage() {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 영수증 목록 조회
  const fetchReceipts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
      });

      const res = await fetch(`/api/receipts?${params}`);
      const json = await res.json();

      if (json.data) {
        setReceipts(json.data);
        setPagination(json.pagination);
      }
    } catch (error) {
      console.error("영수증 조회 실패:", error);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit]);

  useEffect(() => {
    fetchReceipts();
  }, [fetchReceipts]);

  // 파일 업로드 처리
  const handleUpload = async (files: FileList | File[]) => {
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach((file) => {
        formData.append("files", file);
      });

      const res = await fetch("/api/receipts/upload", {
        method: "POST",
        body: formData,
      });

      const json = await res.json();

      if (json.success) {
        alert(json.message);
        fetchReceipts();
      } else {
        alert(json.error || "업로드 실패");
      }
    } catch (error) {
      console.error("업로드 에러:", error);
      alert("업로드 중 오류가 발생했습니다");
    } finally {
      setUploading(false);
    }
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

  // 금액 포맷팅
  const formatAmount = (amount: number) => {
    return amount.toLocaleString("ko-KR") + "원";
  };

  // 날짜 포맷팅
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">영수증 갤러리</h1>
          <p className="text-muted text-sm mt-1">
            총 {pagination.total.toLocaleString()}개
          </p>
        </div>

        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="btn btn-primary"
        >
          {uploading ? (
            "업로드 중..."
          ) : (
            <>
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
            </>
          )}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => e.target.files && handleUpload(e.target.files)}
          className="hidden"
        />
      </div>

      {/* 드래그 앤 드롭 영역 */}
      {receipts.length === 0 && !loading && (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors ${
            dragActive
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
          <button
            onClick={() => fileInputRef.current?.click()}
            className="btn btn-secondary"
          >
            파일 선택
          </button>
        </div>
      )}

      {/* 로딩 */}
      {loading && (
        <div className="text-center py-12 text-muted">로딩 중...</div>
      )}

      {/* 갤러리 그리드 (인스타그램 스타일) */}
      {!loading && receipts.length > 0 && (
        <>
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={`grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 ${
              dragActive ? "opacity-50" : ""
            }`}
          >
            {receipts.map((receipt) => (
              <div
                key={receipt.id}
                onClick={() => setSelectedReceipt(receipt)}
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
                    <p className="text-white font-bold text-lg">
                      {formatAmount(receipt.total)}
                    </p>
                    <p className="text-white/70 text-sm">
                      {formatDate(receipt.paidAt)}
                    </p>
                    {receipt.vendor && (
                      <p className="text-white/70 text-xs mt-1">
                        {receipt.vendor.name}
                      </p>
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
            ))}
          </div>

          {/* 페이지네이션 */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              <button
                onClick={() =>
                  setPagination((prev) => ({
                    ...prev,
                    page: Math.max(1, prev.page - 1),
                  }))
                }
                disabled={pagination.page === 1}
                className="btn btn-secondary disabled:opacity-50"
              >
                이전
              </button>
              <span className="text-muted px-4">
                {pagination.page} / {pagination.totalPages}
              </span>
              <button
                onClick={() =>
                  setPagination((prev) => ({
                    ...prev,
                    page: Math.min(prev.totalPages, prev.page + 1),
                  }))
                }
                disabled={pagination.page === pagination.totalPages}
                className="btn btn-secondary disabled:opacity-50"
              >
                다음
              </button>
            </div>
          )}
        </>
      )}

      {/* 상세 모달 */}
      {selectedReceipt && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedReceipt(null)}
        >
          <div
            className="bg-card border border-border rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 이미지 영역 */}
            <div className="flex-1 bg-black relative min-h-[400px]">
              {selectedReceipt.filePath ? (
                <Image
                  src={selectedReceipt.filePath}
                  alt={`영수증 #${selectedReceipt.id}`}
                  fill
                  className="object-contain"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="text-muted">이미지 없음</span>
                </div>
              )}
            </div>

            {/* 정보 영역 */}
            <div className="w-80 p-6 overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold">영수증 상세</h2>
                <button
                  onClick={() => setSelectedReceipt(null)}
                  className="text-muted hover:text-foreground"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm text-muted">금액</label>
                  <p className="text-2xl font-bold text-accent">
                    {formatAmount(selectedReceipt.total)}
                  </p>
                </div>

                <div>
                  <label className="text-sm text-muted">결제일</label>
                  <p>{formatDate(selectedReceipt.paidAt)}</p>
                </div>

                {selectedReceipt.vendor && (
                  <div>
                    <label className="text-sm text-muted">가맹점</label>
                    <p>{selectedReceipt.vendor.name}</p>
                  </div>
                )}

                {selectedReceipt.category && (
                  <div>
                    <label className="text-sm text-muted">카테고리</label>
                    <p>{selectedReceipt.category.name}</p>
                  </div>
                )}

                {selectedReceipt.memo && (
                  <div>
                    <label className="text-sm text-muted">메모</label>
                    <p>{selectedReceipt.memo}</p>
                  </div>
                )}

                {selectedReceipt.tags.length > 0 && (
                  <div>
                    <label className="text-sm text-muted">태그</label>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {selectedReceipt.tags.map((tag) => (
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
                  <label className="text-sm text-muted">상태</label>
                  <p
                    className={
                      selectedReceipt.status === "parsed"
                        ? "text-green-400"
                        : "text-yellow-400"
                    }
                  >
                    {selectedReceipt.status === "parsed" ? "처리 완료" : "검토 필요"}
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-border">
                <button className="btn btn-primary w-full mb-2">수정</button>
                <button className="btn btn-secondary w-full">거래 연결</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

