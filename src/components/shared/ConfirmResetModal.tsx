"use client";

import { useState } from "react";

interface ConfirmResetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
}

export function ConfirmResetModal({
  isOpen,
  onClose,
  onConfirm,
  isLoading = false,
}: ConfirmResetModalProps) {
  const [confirmText, setConfirmText] = useState("");

  const isConfirmValid = confirmText === "삭제";

  const handleConfirm = () => {
    if (isConfirmValid && !isLoading) {
      onConfirm();
      setConfirmText("");
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      setConfirmText("");
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
      onClick={handleClose}
    >
      <div
        className="bg-card border border-border rounded-2xl max-w-md w-full shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          {/* 헤더 */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-500/20 rounded-lg">
                <svg
                  className="w-6 h-6 text-red-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
              <h2 className="text-xl font-bold">데이터베이스 초기화</h2>
            </div>
            {!isLoading && (
              <button
                onClick={handleClose}
                className="p-2 hover:bg-card-hover rounded-lg transition-colors"
              >
                <svg
                  className="w-5 h-5"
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
            )}
          </div>

          <div className="space-y-4">
            {/* 경고 박스 */}
            <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
              <p className="text-sm font-medium mb-2">⚠️ 경고</p>
              <p className="text-sm text-muted">
                이 작업은 되돌릴 수 없습니다. 모든 영수증 데이터, 거래 내역,
                이미지 파일이 영구적으로 삭제됩니다.
              </p>
            </div>

            {/* 확인 입력 */}
            <div>
              <label className="block text-sm font-medium mb-2">
                확인을 위해{" "}
                <span className="text-red-400 font-bold">&quot;삭제&quot;</span>를
                입력하세요
              </label>
              <input
                type="text"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                disabled={isLoading}
                placeholder="삭제"
                className={`w-full px-4 py-2 border-2 ${
                  isConfirmValid ? "border-red-500" : "border-border"
                } bg-card rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 disabled:opacity-50 disabled:cursor-not-allowed`}
                autoFocus
              />
            </div>

            {/* 버튼 */}
            <div className="flex items-center gap-3 pt-4">
              <button
                onClick={handleClose}
                disabled={isLoading}
                className="flex-1 btn btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                취소
              </button>
              <button
                onClick={handleConfirm}
                disabled={!isConfirmValid || isLoading}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                {isLoading ? "초기화 중..." : "초기화"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

