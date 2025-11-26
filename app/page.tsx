import Link from "next/link";

export default function HomePage() {
  return (
    <div className="max-w-6xl mx-auto">
      {/* 헤더 */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">대시보드</h1>
        <p className="text-muted">통장 거래 내역과 영수증을 한눈에 관리하세요</p>
      </div>

      {/* 퀵 액션 카드 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <Link href="/transactions" className="group">
          <div className="bg-card border border-border rounded-xl p-6 transition-all hover:border-accent hover:shadow-lg hover:shadow-accent/10">
            <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold mb-2 group-hover:text-accent">거래 내역</h3>
            <p className="text-sm text-muted">CSV 업로드 및 거래 내역 조회</p>
          </div>
        </Link>

        <Link href="/receipts" className="group">
          <div className="bg-card border border-border rounded-xl p-6 transition-all hover:border-accent hover:shadow-lg hover:shadow-accent/10">
            <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold mb-2 group-hover:text-accent">영수증 갤러리</h3>
            <p className="text-sm text-muted">영수증 이미지 업로드 및 OCR</p>
          </div>
        </Link>

        <Link href="/reports" className="group">
          <div className="bg-card border border-border rounded-xl p-6 transition-all hover:border-accent hover:shadow-lg hover:shadow-accent/10">
            <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold mb-2 group-hover:text-accent">월별 요약</h3>
            <p className="text-sm text-muted">카테고리별 지출 분석</p>
          </div>
        </Link>
      </div>

      {/* 통계 요약 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-card border border-border rounded-xl p-5">
          <p className="text-sm text-muted mb-1">이번 달 지출</p>
          <p className="text-2xl font-bold text-red-400">-</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-5">
          <p className="text-sm text-muted mb-1">이번 달 수입</p>
          <p className="text-2xl font-bold text-green-400">-</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-5">
          <p className="text-sm text-muted mb-1">총 거래 건수</p>
          <p className="text-2xl font-bold">-</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-5">
          <p className="text-sm text-muted mb-1">영수증 수</p>
          <p className="text-2xl font-bold">-</p>
        </div>
      </div>

      {/* 시작 가이드 */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h2 className="text-xl font-semibold mb-4">🚀 시작하기</h2>
        <ol className="space-y-3 text-muted">
          <li className="flex items-start gap-3">
            <span className="shrink-0 w-6 h-6 bg-accent text-white rounded-full flex items-center justify-center text-sm font-bold">1</span>
            <span><strong className="text-foreground">거래 내역 업로드</strong> - 은행에서 다운받은 CSV 파일을 업로드하세요</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="shrink-0 w-6 h-6 bg-accent text-white rounded-full flex items-center justify-center text-sm font-bold">2</span>
            <span><strong className="text-foreground">영수증 추가</strong> - 영수증 이미지를 업로드하면 OCR로 자동 인식됩니다</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="shrink-0 w-6 h-6 bg-accent text-white rounded-full flex items-center justify-center text-sm font-bold">3</span>
            <span><strong className="text-foreground">매칭 및 분류</strong> - 거래와 영수증을 연결하고 카테고리를 지정하세요</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="shrink-0 w-6 h-6 bg-accent text-white rounded-full flex items-center justify-center text-sm font-bold">4</span>
            <span><strong className="text-foreground">리포트 확인</strong> - 월별 요약표에서 지출 현황을 한눈에 파악하세요</span>
          </li>
        </ol>
      </div>
    </div>
  );
}
