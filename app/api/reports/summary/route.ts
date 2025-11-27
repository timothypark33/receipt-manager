import { NextRequest, NextResponse } from "next/server";
import { getDataSource } from "@/src/lib/db";
import { Transaction } from "@/src/entities";

interface SummaryRow {
  majorCategory: string;
  middleCategory: string;
  minorCategory: string;
  [month: string]: number | string; // 월별 합계
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const year = searchParams.get("year") || new Date().getFullYear().toString();
    const level = searchParams.get("level") || "major"; // major, middle, minor
    const type = searchParams.get("type") || "withdrawal"; // withdrawal, deposit

    const dataSource = await getDataSource();
    const transactionRepo = dataSource.getRepository(Transaction);

    // 해당 연도의 모든 거래 조회
    const transactions = await transactionRepo
      .createQueryBuilder("t")
      .where("t.date LIKE :year", { year: `${year}%` })
      .getMany();

    // 월별 집계 데이터 생성
    const summaryMap = new Map<string, { [month: string]: number }>();
    const months = new Set<string>();

    for (const tx of transactions) {
      const amount = type === "withdrawal" ? tx.withdrawal : tx.deposit;
      if (!amount) continue;

      // 분류 키 생성
      let categoryKey = "";
      if (level === "major") {
        categoryKey = tx.majorCategory || "(미분류)";
      } else if (level === "middle") {
        categoryKey = `${tx.majorCategory || "(미분류)"} > ${tx.middleCategory || "(미분류)"}`;
      } else {
        categoryKey = `${tx.majorCategory || "(미분류)"} > ${tx.middleCategory || "(미분류)"} > ${tx.minorCategory || "(미분류)"}`;
      }

      // 월 추출 (YYYY-MM)
      const month = tx.date.substring(0, 7);
      months.add(month);

      // 집계
      if (!summaryMap.has(categoryKey)) {
        summaryMap.set(categoryKey, {});
      }
      const row = summaryMap.get(categoryKey)!;
      row[month] = (row[month] || 0) + amount;
    }

    // 월 정렬
    const sortedMonths = Array.from(months).sort();

    // 결과 변환
    const data: SummaryRow[] = [];
    for (const [categoryKey, monthData] of summaryMap) {
      const parts = categoryKey.split(" > ");
      const row: SummaryRow = {
        majorCategory: parts[0] || "",
        middleCategory: parts[1] || "",
        minorCategory: parts[2] || "",
      };

      // 월별 데이터 추가
      for (const month of sortedMonths) {
        row[month] = monthData[month] || 0;
      }

      // 합계
      row.total = Object.values(monthData).reduce((sum, val) => sum + val, 0);

      data.push(row);
    }

    // 합계 기준 내림차순 정렬
    data.sort((a, b) => (b.total as number) - (a.total as number));

    // 전체 합계 행 추가
    const totalRow: SummaryRow = {
      majorCategory: "합계",
      middleCategory: "",
      minorCategory: "",
    };
    for (const month of sortedMonths) {
      totalRow[month] = data.reduce((sum, row) => sum + ((row[month] as number) || 0), 0);
    }
    totalRow.total = data.reduce((sum, row) => sum + ((row.total as number) || 0), 0);

    return NextResponse.json({
      data,
      totalRow,
      months: sortedMonths,
      year,
      level,
      type,
    });
  } catch (error) {
    console.error("요약 조회 에러:", error);
    return NextResponse.json(
      { error: "요약 데이터 조회 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}



