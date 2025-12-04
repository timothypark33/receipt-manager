"use client";

import { useState, useEffect, useCallback } from "react";
import { TransactionDetailModal } from "@/src/components/features/transactions/TransactionDetailModal";
import { ReceiptDetailModal } from "@/src/components/features/receipts/ReceiptDetailModal";
import { useReceiptQuery } from "@/src/features/receipts/queries";

interface Transaction {
  id: number;
  date: string;
  name: string;
  withdrawal: number | null;
  deposit: number | null;
  majorCategory: string;
  middleCategory: string;
  minorCategory: string;
  receiptId: number | null;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 50,
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [selectedReceiptId, setSelectedReceiptId] = useState<number | null>(null);

  // 필터 상태
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [month, setMonth] = useState("");

  // 거래 목록 조회
  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        search,
        type,
        month,
      });

      const res = await fetch(`/api/transactions?${params}`);
      const json = await res.json();

      if (json.data) {
        setTransactions(json.data);
        setPagination(json.pagination);
      }
    } catch (error) {
      console.error("거래 조회 실패:", error);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, search, type, month]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  // CSV 파일 업로드
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/transactions/upload", {
        method: "POST",
        body: formData,
      });

      const json = await res.json();

      if (json.success) {
        alert(json.message);
        fetchTransactions();
      } else {
        alert(json.error || "업로드 실패");
      }
    } catch (error) {
      console.error("업로드 에러:", error);
      alert("업로드 중 오류가 발생했습니다");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  // 금액 포맷팅
  const formatAmount = (amount: number | null) => {
    if (amount === null) return "-";
    return amount.toLocaleString("ko-KR") + "원";
  };

  // 검색 핸들러 (디바운스)
  const handleSearch = (value: string) => {
    setSearch(value);
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  // 영수증 클릭 핸들러
  const handleReceiptClick = (receiptId: number, e: React.MouseEvent) => {
    e.stopPropagation(); // 거래 상세 모달 열림 방지
    setSelectedReceiptId(receiptId);
  };

  // 영수증 모달 닫기
  const handleCloseReceiptModal = () => {
    setSelectedReceiptId(null);
  };

  // 영수증 모달 저장 콜백
  const handleReceiptSave = () => {
    fetchTransactions(); // 거래 목록 새로고침
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">거래 내역</h1>
          <p className="text-muted text-sm mt-1">
            총 {pagination.total.toLocaleString()}건
          </p>
        </div>

        {/* CSV 업로드 버튼 */}
        <label className="btn btn-primary cursor-pointer">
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
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                />
              </svg>
              CSV 업로드
            </>
          )}
          <input
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
            disabled={uploading}
            className="hidden"
          />
        </label>
      </div>

      {/* 필터 바 */}
      <div className="bg-card border border-border rounded-lg p-4 mb-6">
        <div className="flex flex-wrap gap-4">
          {/* 검색 */}
          <div className="flex-1 min-w-[200px]">
            <input
              type="text"
              placeholder="거래 내용 검색..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full"
            />
          </div>

          {/* 타입 필터 */}
          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setPagination((prev) => ({ ...prev, page: 1 }));
            }}
            className="w-32"
          >
            <option value="all">전체</option>
            <option value="withdrawal">출금</option>
            <option value="deposit">입금</option>
          </select>

          {/* 월 필터 */}
          <input
            type="month"
            value={month}
            onChange={(e) => {
              setMonth(e.target.value);
              setPagination((prev) => ({ ...prev, page: 1 }));
            }}
            className="w-40"
          />

          {/* 필터 초기화 */}
          {(search || type !== "all" || month) && (
            <button
              onClick={() => {
                setSearch("");
                setType("all");
                setMonth("");
                setPagination((prev) => ({ ...prev, page: 1 }));
              }}
              className="btn btn-secondary"
            >
              초기화
            </button>
          )}
        </div>
      </div>

      {/* 테이블 */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-card-hover">
              <tr>
                <th className="text-left px-4 py-3 text-sm font-medium text-muted">
                  날짜
                </th>
                <th className="text-left px-4 py-3 text-sm font-medium text-muted">
                  내용
                </th>
                <th className="text-right px-4 py-3 text-sm font-medium text-muted">
                  출금
                </th>
                <th className="text-right px-4 py-3 text-sm font-medium text-muted">
                  입금
                </th>
                <th className="text-left px-4 py-3 text-sm font-medium text-muted">
                  분류
                </th>
                <th className="text-left px-4 py-3 text-sm font-medium text-muted">
                  영수증
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-muted">
                    로딩 중...
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-muted">
                    <div className="flex flex-col items-center gap-2">
                      <svg
                        className="w-12 h-12 text-border"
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
                      <p>거래 내역이 없습니다</p>
                      <p className="text-sm">CSV 파일을 업로드하여 시작하세요</p>
                    </div>
                  </td>
                </tr>
              ) : (
                transactions.map((tx) => (
                  <tr
                    key={tx.id}
                    onClick={() => setSelectedTransaction(tx)}
                    className="border-t border-border hover:bg-card-hover transition-colors cursor-pointer"
                  >
                    <td className="px-4 py-3 text-sm">{tx.date}</td>
                    <td className="px-4 py-3">
                      {tx.name || "-"}
                    </td>
                    <td className="px-4 py-3 text-right text-red-400">
                      {tx.withdrawal ? formatAmount(tx.withdrawal) : "-"}
                    </td>
                    <td className="px-4 py-3 text-right text-green-400">
                      {tx.deposit ? formatAmount(tx.deposit) : "-"}
                    </td>
                    <td className="px-4 py-3 text-sm text-muted">
                      {[tx.majorCategory, tx.middleCategory, tx.minorCategory]
                        .filter(Boolean)
                        .join(" > ") || "-"}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {tx.receiptId ? (
                        <button
                          onClick={(e) => handleReceiptClick(tx.receiptId!, e)}
                          className="text-blue-500 hover:text-blue-600 hover:underline transition-colors"
                        >
                          #{tx.receiptId}
                        </button>
                      ) : (
                        <span className="text-muted">-</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* 페이지네이션 */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-border">
            <p className="text-sm text-muted">
              {(pagination.page - 1) * pagination.limit + 1} -{" "}
              {Math.min(pagination.page * pagination.limit, pagination.total)} /{" "}
              {pagination.total}건
            </p>
            <div className="flex gap-2">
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
          </div>
        )}
      </div>

      {/* 거래 상세 모달 */}
      {selectedTransaction && (
        <TransactionDetailModal
          transaction={selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
          onUpdate={fetchTransactions}
        />
      )}

      {/* 영수증 상세 모달 */}
      <ReceiptDetailModalWrapper
        receiptId={selectedReceiptId}
        onClose={handleCloseReceiptModal}
        onSave={handleReceiptSave}
      />
    </div>
  );
}

// 영수증 모달 래퍼 컴포넌트 (useReceiptQuery 사용)
function ReceiptDetailModalWrapper({
  receiptId,
  onClose,
  onSave,
}: {
  receiptId: number | null;
  onClose: () => void;
  onSave: () => void;
}) {
  const { data: receipt, isLoading } = useReceiptQuery(receiptId);

  console.log("receiptId", receiptId)
  if (!receiptId) return null;

  return (
    <ReceiptDetailModal
      receipt={receipt || null}
      isOpen={receiptId !== null}
      onClose={onClose}
      onSave={(updatedReceipt) => {
        onSave(); // 거래 목록 새로고침
      }}
    />
  );
}



