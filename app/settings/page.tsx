"use client";

import { useState } from "react";
import { ConfirmResetModal } from "@/src/components/shared";

export default function SettingsPage() {
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const handleReset = async () => {
    setIsResetting(true);
    try {
      const res = await fetch("/api/settings/reset", {
        method: "POST",
      });

      const json = await res.json();

      if (json.success) {
        alert("데이터베이스가 초기화되었습니다.");
        setIsResetModalOpen(false);
        // 페이지 새로고침
        window.location.reload();
      } else {
        alert(json.error || "초기화 실패");
      }
    } catch (error) {
      console.error("초기화 에러:", error);
      alert("초기화 중 오류가 발생했습니다");
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* 헤더 */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold">설정</h1>
        <p className="text-muted text-sm mt-1">애플리케이션 설정을 관리합니다</p>
      </div>

      {/* 데이터베이스 섹션 */}
      <div className="bg-card border border-border rounded-xl overflow-hidden mb-6">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="font-semibold">데이터베이스</h2>
        </div>
        <div className="p-6 space-y-4">
          {/* DB 정보 */}
          <div className="flex items-center justify-between py-3 border-b border-border">
            <div>
              <p className="font-medium">데이터베이스 타입</p>
              <p className="text-sm text-muted">SQLite (better-sqlite3)</p>
            </div>
            <span className="px-3 py-1 bg-green-500/20 text-green-400 text-sm rounded-full">
              연결됨
            </span>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-border">
            <div>
              <p className="font-medium">파일 위치</p>
              <p className="text-sm text-muted font-mono">./database.sqlite</p>
            </div>
          </div>

          {/* 초기화 버튼 */}
          <div className="pt-4">
            <button
              onClick={() => setIsResetModalOpen(true)}
              className="w-full px-4 py-3 bg-red-600/20 border border-red-600/50 text-red-400 rounded-lg hover:bg-red-600/30 transition-colors font-medium"
            >
              <svg
                className="w-5 h-5 inline mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
              데이터베이스 초기화
            </button>
            <p className="text-xs text-muted mt-2 text-center">
              모든 데이터가 영구적으로 삭제됩니다
            </p>
          </div>
        </div>
      </div>

      {/* 저장소 섹션 */}
      <div className="bg-card border border-border rounded-xl overflow-hidden mb-6">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="font-semibold">파일 저장소</h2>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between py-3 border-b border-border">
            <div>
              <p className="font-medium">저장 위치</p>
              <p className="text-sm text-muted font-mono">
                ./public/uploads/receipts/
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between py-3">
            <div>
              <p className="font-medium">저장 방식</p>
              <p className="text-sm text-muted">로컬 파일 시스템</p>
            </div>
            <span className="px-3 py-1 bg-blue-500/20 text-blue-400 text-sm rounded-full">
              로컬
            </span>
          </div>
        </div>
      </div>

      {/* 앱 정보 */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="font-semibold">앱 정보</h2>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between py-3 border-b border-border">
            <p className="font-medium">버전</p>
            <p className="text-muted">0.1.0</p>
          </div>
          <div className="flex items-center justify-between py-3 border-b border-border">
            <p className="font-medium">프레임워크</p>
            <p className="text-muted">Next.js 16</p>
          </div>
          <div className="flex items-center justify-between py-3">
            <p className="font-medium">ORM</p>
            <p className="text-muted">TypeORM</p>
          </div>
        </div>
      </div>

      {/* 초기화 모달 */}
      <ConfirmResetModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        onConfirm={handleReset}
        isLoading={isResetting}
      />
    </div>
  );
}

