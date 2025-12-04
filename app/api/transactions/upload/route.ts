import { NextRequest, NextResponse } from "next/server";
import { getDataSource } from "@/src/lib/db";
import { Transaction } from "@/src/entities";
import { DeepPartial } from "typeorm";

interface CSVRow {
  date: string;
  name: string;
  withdrawal: string;
  deposit: string;
  majorCategory: string;
  middleCategory: string;
  minorCategory: string;
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

function parseAmount(value: string): number | null {
  if (!value || value === "-" || value === "") return null;
  // 콤마 제거 및 숫자 변환
  const cleaned = value.replace(/,/g, "").replace(/원/g, "").trim();
  const num = parseFloat(cleaned);
  return isNaN(num) ? null : num;
}

function parseDate(value: string): string {
  // 다양한 날짜 형식 지원: YYYY-MM-DD, YYYY.MM.DD, YYYY/MM/DD
  const cleaned = value.replace(/[./]/g, "-").trim();
  return cleaned;
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "파일이 없습니다" }, { status: 400 });
    }

    const text = await file.text();
    const lines = text.split(/\r?\n/).filter((line) => line.trim());

    if (lines.length < 2) {
      return NextResponse.json(
        { error: "CSV 파일에 데이터가 없습니다" },
        { status: 400 }
      );
    }

    // 헤더 파싱 (첫 번째 줄)
    const headers = parseCSVLine(lines[0]).map((h) => h.toLowerCase());

    // 컬럼 인덱스 찾기 (유연하게 매핑)
    const findIndex = (keywords: string[]) =>
      headers.findIndex((h) =>
        keywords.some((k) => h.includes(k))
      );

    const dateIdx = findIndex(["날짜", "date", "일자", "거래일"]);
    const nameIdx = findIndex(["이름", "name", "적요", "내용", "거래내용"]);
    const withdrawalIdx = findIndex(["출금", "withdrawal", "지출", "출금액"]);
    const depositIdx = findIndex(["입금", "deposit", "수입", "입금액"]);
    const majorIdx = findIndex(["대분류", "major", "대"]);
    const middleIdx = findIndex(["중분류", "middle", "중"]);
    const minorIdx = findIndex(["소분류", "minor", "소"]);

    if (dateIdx === -1) {
      return NextResponse.json(
        { error: "날짜 컬럼을 찾을 수 없습니다" },
        { status: 400 }
      );
    }

    const dataSource = await getDataSource();
    const transactionRepo = dataSource.getRepository(Transaction);

    const transactions: Transaction[] = [];

    // 데이터 행 파싱 (헤더 제외)
    for (let i = 1; i < lines.length; i++) {
      const values = parseCSVLine(lines[i]);
      if (values.length === 0 || !values[dateIdx]) continue;

      const transactionData: DeepPartial<Transaction> = {
        date: parseDate(values[dateIdx] || ""),
        name: nameIdx >= 0 ? values[nameIdx] || "" : "",
        withdrawal: withdrawalIdx >= 0 ? parseAmount(values[withdrawalIdx]) : null,
        deposit: depositIdx >= 0 ? parseAmount(values[depositIdx]) : null,
        majorCategory: majorIdx >= 0 ? values[majorIdx] || "" : "",
        middleCategory: middleIdx >= 0 ? values[middleIdx] || "" : "",
        minorCategory: minorIdx >= 0 ? values[minorIdx] || "" : "",
        sourceFile: file.name,
        rawRow: lines[i],
      };

      const transaction = transactionRepo.create(transactionData);
      transactions.push(transaction);
    }

    // 일괄 저장
    await transactionRepo.save(transactions);

    return NextResponse.json({
      success: true,
      message: `${transactions.length}건의 거래가 업로드되었습니다`,
      count: transactions.length,
    });
  } catch (error) {
    console.error("CSV 업로드 에러:", error);
    return NextResponse.json(
      { error: "CSV 파일 처리 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}



