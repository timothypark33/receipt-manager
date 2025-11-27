"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

interface SummaryRow {
  majorCategory: string;
  middleCategory: string;
  minorCategory: string;
  total: number;
  [month: string]: number | string;
}

export default function ReportsPage() {
  const router = useRouter();
  const [data, setData] = useState<SummaryRow[]>([]);
  const [totalRow, setTotalRow] = useState<SummaryRow | null>(null);
  const [months, setMonths] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // 필터 상태
  const [year, setYear] = useState(new Date().getFullYear().toString());
  const [level, setLevel] = useState("major");
  const [type, setType] = useState("withdrawal");

  // 데이터 조회
  const fetchSummary = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ year, level, type });
      const res = await fetch(`/api/reports/summary?${params}`);
      const json = await res.json();

      if (json.data) {
        setData(json.data);
        setTotalRow(json.totalRow);
        setMonths(json.months);
      }
    } catch (error) {
      console.error("요약 조회 실패:", error);
    } finally {
      setLoading(false);
    }
  }, [year, level, type]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  // 금액 포맷팅
  const formatAmount = (amount: number) => {
    if (amount === 0) return "-";
    return amount.toLocaleString("ko-KR");
  };

  // 월 표시 포맷
  const formatMonth = (month: string) => {
    const [y, m] = month.split("-");
    return `${parseInt(m)}월`;
  };

  // 셀 클릭 핸들러 - 해당 거래 목록으로 이동
  const handleCellClick = (row: SummaryRow, month: string) => {
    const params = new URLSearchParams({
      month,
      majorCategory: row.majorCategory,
    });
    router.push(`/transactions?${params}`);
  };

  // 연도 옵션 생성
  const yearOptions = [];
  const currentYear = new Date().getFullYear();
  for (let y = currentYear; y >= currentYear - 5; y--) {
    yearOptions.push(y.toString());
  }

  return (
    <div className="max-w-full mx-auto">
      {/* 헤더 */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold">월별 요약표</h1>
        <p className="text-muted text-sm mt-1">
          카테고리별 {type === "withdrawal" ? "지출" : "수입"} 현황
        </p>
      </div>

      {/* 필터 바 */}
      <div className="bg-card border border-border rounded-lg p-4 mb-6">
        <div className="flex flex-wrap gap-4">
          {/* 연도 선택 */}
          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="w-28"
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                {y}년
              </option>
            ))}
          </select>

          {/* 분류 레벨 */}
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="w-32"
          >
            <option value="major">대분류</option>
            <option value="middle">대+중분류</option>
            <option value="minor">소분류까지</option>
          </select>

          {/* 타입 */}
          <div className="flex rounded-lg overflow-hidden border border-border">
            <button
              onClick={() => setType("withdrawal")}
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                type === "withdrawal"
                  ? "bg-red-500 text-white"
                  : "bg-card hover:bg-card-hover"
              }`}
            >
              지출
            </button>
            <button
              onClick={() => setType("deposit")}
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                type === "deposit"
                  ? "bg-green-500 text-white"
                  : "bg-card hover:bg-card-hover"
              }`}
            >
              수입
            </button>
          </div>
        </div>
      </div>

      {/* 테이블 */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="text-center py-12 text-muted">로딩 중...</div>
          ) : data.length === 0 ? (
            <div className="text-center py-12 text-muted">
              <p>데이터가 없습니다</p>
              <p className="text-sm mt-1">거래 내역을 먼저 업로드하세요</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-card-hover">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-muted sticky left-0 bg-card-hover z-10 min-w-[200px]">
                    분류
                  </th>
                  {months.map((month) => (
                    <th
                      key={month}
                      className="text-right px-4 py-3 font-medium text-muted min-w-[100px]"
                    >
                      {formatMonth(month)}
                    </th>
                  ))}
                  <th className="text-right px-4 py-3 font-medium text-muted min-w-[120px] bg-card-hover">
                    합계
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.map((row, idx) => (
                  <tr
                    key={idx}
                    className="border-t border-border hover:bg-card-hover/50"
                  >
                    <td className="px-4 py-3 sticky left-0 bg-card z-10">
                      <div className="font-medium">{row.majorCategory}</div>
                      {row.middleCategory && (
                        <div className="text-muted text-xs">
                          {row.middleCategory}
                          {row.minorCategory && ` > ${row.minorCategory}`}
                        </div>
                      )}
                    </td>
                    {months.map((month) => (
                      <td
                        key={month}
                        onClick={() => handleCellClick(row, month)}
                        className={`text-right px-4 py-3 cursor-pointer hover:bg-accent/20 transition-colors ${
                          type === "withdrawal" ? "text-red-400" : "text-green-400"
                        }`}
                      >
                        {formatAmount((row[month] as number) || 0)}
                      </td>
                    ))}
                    <td
                      className={`text-right px-4 py-3 font-bold ${
                        type === "withdrawal" ? "text-red-400" : "text-green-400"
                      }`}
                    >
                      {formatAmount(row.total)}
                    </td>
                  </tr>
                ))}

                {/* 합계 행 */}
                {totalRow && (
                  <tr className="border-t-2 border-border bg-card-hover font-bold">
                    <td className="px-4 py-3 sticky left-0 bg-card-hover z-10">
                      합계
                    </td>
                    {months.map((month) => (
                      <td
                        key={month}
                        className={`text-right px-4 py-3 ${
                          type === "withdrawal" ? "text-red-400" : "text-green-400"
                        }`}
                      >
                        {formatAmount((totalRow[month] as number) || 0)}
                      </td>
                    ))}
                    <td
                      className={`text-right px-4 py-3 ${
                        type === "withdrawal" ? "text-red-400" : "text-green-400"
                      }`}
                    >
                      {formatAmount(totalRow.total)}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* 안내 */}
      <p className="text-muted text-sm mt-4">
        💡 셀을 클릭하면 해당 월/카테고리의 거래 내역을 볼 수 있습니다
      </p>
    </div>
  );
}



