import { NextRequest, NextResponse } from "next/server";
import { getDataSource } from "@/src/lib/db";
import { Receipt } from "@/src/entities/Receipt";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q") || "";
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const minAmount = searchParams.get("minAmount");
    const maxAmount = searchParams.get("maxAmount");
    const unlinkedOnly = searchParams.get("unlinkedOnly") !== "false";
    const limit = parseInt(searchParams.get("limit") || "100");

    const dataSource = await getDataSource();
    const receiptRepo = dataSource.getRepository(Receipt);

    let queryBuilder = receiptRepo
      .createQueryBuilder("r")
      .where("r.deletedAt IS NULL");

    // 연결되지 않은 것만 검색
    if (unlinkedOnly) {
      queryBuilder = queryBuilder.andWhere("r.transactionId IS NULL");
    }

    // 상호명 검색
    if (q) {
      queryBuilder = queryBuilder.andWhere("r.spender LIKE :q", {
        q: `%${q}%`,
      });
    }

    // 날짜 범위
    if (startDate) {
      queryBuilder = queryBuilder.andWhere("r.paidAt >= :startDate", {
        startDate,
      });
    }

    if (endDate) {
      queryBuilder = queryBuilder.andWhere("r.paidAt <= :endDate", {
        endDate,
      });
    }

    // 금액 범위
    if (minAmount) {
      queryBuilder = queryBuilder.andWhere("r.total >= :minAmount", {
        minAmount: parseFloat(minAmount),
      });
    }

    if (maxAmount) {
      queryBuilder = queryBuilder.andWhere("r.total <= :maxAmount", {
        maxAmount: parseFloat(maxAmount),
      });
    }

    // 최신순 정렬
    queryBuilder = queryBuilder
      .orderBy("r.paidAt", "DESC")
      .limit(limit);

    const receipts = await queryBuilder.getMany();
    const total = await queryBuilder.getCount();

    // 응답 데이터 변환
    const data = receipts.map((receipt) => ({
      id: receipt.id,
      paidAt: receipt.paidAt,
      totalPrice: receipt.total,
      storeName: receipt.spender || null,
      transactionId: receipt.transactionId,
      imageUrl: receipt.filePath
        ? `/uploads/receipts/${receipt.filePath}`
        : null,
      thumbnailUrl: receipt.thumbnailPath
        ? `/uploads/receipts/${receipt.thumbnailPath}`
        : null,
    }));

    return NextResponse.json({ data, total });
  } catch (error) {
    console.error("영수증 검색 오류:", error);
    return NextResponse.json(
      {
        error: "영수증 검색 중 오류가 발생했습니다",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
