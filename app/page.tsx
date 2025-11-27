import {
  QuickActionCard,
  StatCard,
  GuideStep,
} from "@/src/components/features/dashboard";

// 퀵 액션 데이터
const quickActions = [
  {
    href: "/transactions",
    title: "거래 내역",
    description: "CSV 업로드 및 거래 내역 조회",
    iconBgClass: "bg-blue-500/20",
    iconClass: "text-blue-400",
    iconPath:
      "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2",
  },
  {
    href: "/receipts",
    title: "영수증 갤러리",
    description: "영수증 이미지 업로드 및 OCR",
    iconBgClass: "bg-green-500/20",
    iconClass: "text-green-400",
    iconPath:
      "M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z",
  },
  {
    href: "/reports",
    title: "월별 요약",
    description: "카테고리별 지출 분석",
    iconBgClass: "bg-purple-500/20",
    iconClass: "text-purple-400",
    iconPath:
      "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
  },
];

// 통계 데이터
const stats = [
  { label: "이번 달 지출", value: "-", valueClassName: "text-red-400" },
  { label: "이번 달 수입", value: "-", valueClassName: "text-green-400" },
  { label: "총 거래 건수", value: "-", valueClassName: "" },
  { label: "영수증 수", value: "-", valueClassName: "" },
];

// 가이드 단계 데이터
const guideSteps = [
  {
    title: "거래 내역 업로드",
    description: "은행에서 다운받은 CSV 파일을 업로드하세요",
  },
  {
    title: "영수증 추가",
    description: "영수증 이미지를 업로드하면 OCR로 자동 인식됩니다",
  },
  {
    title: "매칭 및 분류",
    description: "거래와 영수증을 연결하고 카테고리를 지정하세요",
  },
  {
    title: "리포트 확인",
    description: "월별 요약표에서 지출 현황을 한눈에 파악하세요",
  },
];

export default function HomePage() {
  return (
    <div className="max-w-6xl mx-auto">
      {/* 헤더 */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">대시보드</h1>
        <p className="text-muted">
          통장 거래 내역과 영수증을 한눈에 관리하세요
        </p>
      </div>

      {/* 퀵 액션 카드 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {quickActions.map((action) => (
          <QuickActionCard
            key={action.href}
            href={action.href}
            title={action.title}
            description={action.description}
            iconBgClass={action.iconBgClass}
            icon={
              <svg
                className={`w-6 h-6 ${action.iconClass}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d={action.iconPath}
                />
              </svg>
            }
          />
        ))}
      </div>

      {/* 통계 요약 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <StatCard
            key={stat.label}
            label={stat.label}
            value={stat.value}
            valueClassName={stat.valueClassName}
          />
        ))}
      </div>

      {/* 시작 가이드 */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h2 className="text-xl font-semibold mb-4">🚀 시작하기</h2>
        <ol className="space-y-3 text-muted">
          {guideSteps.map((step, index) => (
            <GuideStep
              key={index}
              step={index + 1}
              title={step.title}
              description={step.description}
            />
          ))}
        </ol>
      </div>
    </div>
  );
}
