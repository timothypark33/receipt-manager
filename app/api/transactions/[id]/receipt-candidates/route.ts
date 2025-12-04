import { NextRequest, NextResponse } from "next/server";
import { getDataSource } from "@/src/lib/db";
import { Transaction } from "@/src/entities/Transaction";
import { Receipt } from "@/src/entities/Receipt";

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { id } = await params;
    const transactionId = parseInt(id);

    if (isNaN(transactionId)) {
      return NextResponse.json(
        { error: "잘못된 거래 ID입니다" },
        { status: 400 }
      );
    }

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "50");

    const dataSource = await getDataSource();
    const transactionRepo = dataSource.getRepository(Transaction);
    const receiptRepo = dataSource.getRepository(Receipt);

    // 거래 내역 조회
    const transaction = await transactionRepo.findOne({
      where: { id: transactionId },
    });

    if (!transaction) {
      return NextResponse.json(
        { error: "거래 내역을 찾을 수 없습니다" },
        { status: 404 }
      );
    }

    // 거래 금액 계산 (출금 또는 입금)
    const amount = transaction.withdrawal || transaction.deposit;

    if (!amount) {
      return NextResponse.json(
        { error: "거래 금액이 없습니다" },
        { status: 400 }
      );
    }

    // 6개월 = 약 180일
    const sixMonthsInSeconds = 180 * 24 * 60 * 60;

    // 매칭 후보 조회
    // SQLite에서 날짜 차이 계산
    const candidates = await receiptRepo
      .createQueryBuilder("r")
      .where("r.total = :amount", { amount })
      .andWhere("r.transactionId IS NULL")
      .andWhere("r.deletedAt IS NULL")
      .andWhere(
        `ABS((julianday(r.paid_at) - julianday(:date)) * 86400) <= :maxDiff`,
        {
          date: transaction.date,
          maxDiff: sixMonthsInSeconds,
        }
      )
      .orderBy(
        `ABS((julianday(r.paid_at) - julianday(:date)) * 86400)`,
        "ASC"
      )
      .limit(limit)
      .getMany();

    // 응답 데이터 변환
    const data = candidates.map((receipt) => {
      const transactionDate = new Date(transaction.date);
      const receiptDate = new Date(receipt.paidAt);
      const dateDiffMs = Math.abs(
        transactionDate.getTime() - receiptDate.getTime()
      );
      const dateDiffDays = dateDiffMs / (1000 * 60 * 60 * 24);

      return {
        id: receipt.id,
        paidAt: receipt.paidAt,
        totalPrice: receipt.total,
        storeName: receipt.spender || null,
        dateDiff: dateDiffMs,
        dateDiffDays: Number(dateDiffDays.toFixed(2)),
        imageUrl: receipt.filePath
          ? `/uploads/receipts/${receipt.filePath}`
          : null,
      };
    });

    return NextResponse.json({ data });
  } catch (error) {
    console.error("매칭 후보 조회 오류:", error);
    return NextResponse.json(
      {
        error: "매칭 후보 조회 중 오류가 발생했습니다",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
