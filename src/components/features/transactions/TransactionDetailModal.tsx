"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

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

interface ReceiptCandidate {
  id: number;
  paidAt: string;
  totalPrice: number;
  storeName: string | null;
  dateDiff: number;
  dateDiffDays: number;
  imageUrl: string | null;
}

interface TransactionDetailModalProps {
  transaction: Transaction;
  onClose: () => void;
  onUpdate: () => void;
}

export function TransactionDetailModal({
  transaction,
  onClose,
  onUpdate,
}: TransactionDetailModalProps) {
  const [candidates, setCandidates] = useState<ReceiptCandidate[]>([]);
  const [loading, setLoading] = useState(false);
  const [linking, setLinking] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);

  const amount = transaction.withdrawal || transaction.deposit || 0;

  // 매칭 후보 조회
  useEffect(() => {
    fetchCandidates();
  }, [transaction.id]);

  const fetchCandidates = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/transactions/${transaction.id}/receipt-candidates?limit=5`
      );
      const json = await res.json();
      if (json.data) {
        setCandidates(json.data);
      }
    } catch (error) {
      console.error("후보 조회 실패:", error);
    } finally {
      setLoading(false);
    }
  };

  // 영수증 연결
  const handleLink = async (receiptId: number) => {
    if (!confirm("이 영수증과 연결하시겠습니까?")) return;

    setLinking(true);
    try {
      const res = await fetch(
        `/api/transactions/${transaction.id}/link-receipt`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ receiptId }),
        }
      );

      const json = await res.json();

      if (res.ok) {
        alert("영수증이 연결되었습니다");
        onUpdate();
        onClose();
      } else {
        if (res.status === 409) {
          alert(
            `이미 다른 거래(ID: ${json.linkedTransactionId})에 연결된 영수증입니다`
          );
        } else {
          alert(json.error || "연결에 실패했습니다");
        }
      }
    } catch (error) {
      console.error("연결 실패:", error);
      alert("연결 중 오류가 발생했습니다");
    } finally {
      setLinking(false);
    }
  };

  // 연결 해제
  const handleUnlink = async () => {
    if (!confirm("영수증 연결을 해제하시겠습니까?")) return;

    setLinking(true);
    try {
      const res = await fetch(
        `/api/transactions/${transaction.id}/link-receipt`,
        {
          method: "DELETE",
        }
      );

      const json = await res.json();

      if (res.ok) {
        alert("연결이 해제되었습니다");
        onUpdate();
        fetchCandidates(); // 후보 다시 조회
      } else {
        alert(json.error || "해제에 실패했습니다");
      }
    } catch (error) {
      console.error("해제 실패:", error);
      alert("해제 중 오류가 발생했습니다");
    } finally {
      setLinking(false);
    }
  };

  const formatAmount = (num: number) => {
    return new Intl.NumberFormat("ko-KR").format(num) + "원";
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString("ko-KR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-background border border-border rounded-lg max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col">
          {/* 헤더 */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <h2 className="text-xl font-bold">거래 상세</h2>
            <button
              onClick={onClose}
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

          {/* 본문 */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* 거래 정보 */}
            <div className="space-y-3">
              <h3 className="font-semibold text-lg">거래 정보</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted mb-1">날짜</p>
                  <p>{transaction.date}</p>
                </div>
                <div>
                  <p className="text-sm text-muted mb-1">내용</p>
                  <p>{transaction.name || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted mb-1">출금</p>
                  <p className="text-red-400">
                    {transaction.withdrawal
                      ? formatAmount(transaction.withdrawal)
                      : "-"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted mb-1">입금</p>
                  <p className="text-green-400">
                    {transaction.deposit ? formatAmount(transaction.deposit) : "-"}
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-muted mb-1">분류</p>
                  <p>
                    {[
                      transaction.majorCategory,
                      transaction.middleCategory,
                      transaction.minorCategory,
                    ]
                      .filter(Boolean)
                      .join(" > ") || "-"}
                  </p>
                </div>
              </div>
            </div>

            {/* 연결된 영수증 */}
            {transaction.receiptId && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-lg">연결된 영수증</h3>
                  <button
                    onClick={handleUnlink}
                    disabled={linking}
                    className="btn btn-secondary text-sm"
                  >
                    {linking ? "처리 중..." : "연결 해제"}
                  </button>
                </div>
                <div className="bg-card border border-border rounded-lg p-4">
                  <p className="text-sm text-muted">
                    영수증 ID: {transaction.receiptId}
                  </p>
                </div>
              </div>
            )}

            {/* 매칭 후보 */}
            {!transaction.receiptId && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-lg">연결 가능한 영수증</h3>
                  <button
                    onClick={() => setShowSearchModal(true)}
                    className="btn btn-secondary text-sm"
                  >
                    직접 찾기
                  </button>
                </div>

                {loading ? (
                  <div className="text-center py-8 text-muted">로딩 중...</div>
                ) : candidates.length === 0 ? (
                  <div className="text-center py-8 text-muted">
                    <p>매칭 가능한 영수증이 없습니다</p>
                    <p className="text-sm mt-1">
                      금액: {formatAmount(amount)} / 최근 6개월 이내
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {candidates.map((candidate) => (
                      <div
                        key={candidate.id}
                        className="bg-card border border-border rounded-lg p-4 flex gap-4 items-start hover:bg-card-hover transition-colors"
                      >
                        {/* 영수증 썸네일 */}
                        {candidate.imageUrl && (
                          <div className="w-20 h-20 relative rounded overflow-hidden bg-muted flex-shrink-0">
                            <Image
                              src={candidate.imageUrl}
                              alt="영수증"
                              fill
                              className="object-cover"
                            />
                          </div>
                        )}

                        {/* 정보 */}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">
                            {candidate.storeName || "상호명 없음"}
                          </p>
                          <p className="text-sm text-muted">
                            {formatDate(candidate.paidAt)}
                          </p>
                          <p className="text-sm font-medium mt-1">
                            {formatAmount(candidate.totalPrice)}
                          </p>
                          <p className="text-xs text-muted mt-1">
                            날짜 차이: {candidate.dateDiffDays.toFixed(1)}일
                          </p>
                        </div>

                        {/* 연결 버튼 */}
                        <button
                          onClick={() => handleLink(candidate.id)}
                          disabled={linking}
                          className="btn btn-primary text-sm flex-shrink-0"
                        >
                          {linking ? "처리 중..." : "연결"}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 직접 찾기 모달 */}
      {showSearchModal && (
        <ReceiptSearchModal
          transactionAmount={amount}
          onClose={() => setShowSearchModal(false)}
          onSelect={handleLink}
        />
      )}
    </>
  );
}

// 직접 찾기 모달 (간단 버전)
interface ReceiptSearchModalProps {
  transactionAmount: number;
  onClose: () => void;
  onSelect: (receiptId: number) => void;
}

function ReceiptSearchModal({
  transactionAmount,
  onClose,
  onSelect,
}: ReceiptSearchModalProps) {
  const [receipts, setReceipts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const handleSearch = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        unlinkedOnly: "true",
        limit: "50",
      });

      if (search) params.append("q", search);
      if (startDate) params.append("startDate", startDate);
      if (endDate) params.append("endDate", endDate);
      params.append("minAmount", transactionAmount.toString());
      params.append("maxAmount", transactionAmount.toString());

      const res = await fetch(`/api/receipts/search?${params}`);
      const json = await res.json();
      if (json.data) {
        setReceipts(json.data);
      }
    } catch (error) {
      console.error("검색 실패:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleSearch();
  }, []);

  const formatAmount = (num: number) => {
    return new Intl.NumberFormat("ko-KR").format(num) + "원";
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
      <div className="bg-background border border-border rounded-lg max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* 헤더 */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="text-xl font-bold">영수증 직접 찾기</h2>
          <button onClick={onClose} className="text-muted hover:text-foreground">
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

        {/* 검색 필터 */}
        <div className="p-6 border-b border-border space-y-3">
          <div className="flex gap-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="상호명 검색"
              className="flex-1"
            />
            <button onClick={handleSearch} className="btn btn-primary">
              검색
            </button>
          </div>
          <div className="flex gap-3">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="flex-1"
            />
            <span className="text-muted self-center">~</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="flex-1"
            />
          </div>
          <p className="text-sm text-muted">
            금액: {formatAmount(transactionAmount)} (정확히 일치하는 영수증만 표시)
          </p>
        </div>

        {/* 결과 */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="text-center py-8 text-muted">검색 중...</div>
          ) : receipts.length === 0 ? (
            <div className="text-center py-8 text-muted">
              검색 결과가 없습니다
            </div>
          ) : (
            <div className="space-y-3">
              {receipts.map((receipt) => (
                <div
                  key={receipt.id}
                  className="bg-card border border-border rounded-lg p-4 flex gap-4 items-center hover:bg-card-hover transition-colors"
                >
                  {receipt.thumbnailUrl && (
                    <div className="w-16 h-16 relative rounded overflow-hidden bg-muted flex-shrink-0">
                      <Image
                        src={receipt.thumbnailUrl}
                        alt="영수증"
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">
                      {receipt.storeName || "상호명 없음"}
                    </p>
                    <p className="text-sm text-muted">{receipt.paidAt}</p>
                    <p className="text-sm font-medium mt-1">
                      {formatAmount(receipt.totalPrice)}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      onSelect(receipt.id);
                      onClose();
                    }}
                    className="btn btn-primary text-sm flex-shrink-0"
                  >
                    선택
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
