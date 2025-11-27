import { NextRequest, NextResponse } from "next/server";
import { getDataSource } from "@/src/lib/db";
import { Transaction } from "@/src/entities";
import { Like, Between, IsNull, Not } from "typeorm";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // 쿼리 파라미터
    const search = searchParams.get("search") || "";
    const type = searchParams.get("type") || "all"; // all, withdrawal, deposit
    const month = searchParams.get("month") || ""; // YYYY-MM
    const majorCategory = searchParams.get("majorCategory") || "";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");

    const dataSource = await getDataSource();
    const transactionRepo = dataSource.getRepository(Transaction);

    // 쿼리 빌더 사용
    const qb = transactionRepo.createQueryBuilder("t");

    // 검색어 필터
    if (search) {
      qb.andWhere("t.name LIKE :search", { search: `%${search}%` });
    }

    // 입출금 타입 필터
    if (type === "withdrawal") {
      qb.andWhere("t.withdrawal IS NOT NULL AND t.withdrawal > 0");
    } else if (type === "deposit") {
      qb.andWhere("t.deposit IS NOT NULL AND t.deposit > 0");
    }

    // 월 필터
    if (month) {
      qb.andWhere("t.date LIKE :month", { month: `${month}%` });
    }

    // 대분류 필터
    if (majorCategory) {
      qb.andWhere("t.majorCategory = :majorCategory", { majorCategory });
    }

    // 정렬 및 페이지네이션
    qb.orderBy("t.date", "DESC")
      .addOrderBy("t.id", "DESC")
      .skip((page - 1) * limit)
      .take(limit);

    const [transactions, total] = await qb.getManyAndCount();

    return NextResponse.json({
      data: transactions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("거래 조회 에러:", error);
    return NextResponse.json(
      { error: "거래 내역 조회 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...updateData } = body;

    if (!id) {
      return NextResponse.json(
        { error: "거래 ID가 필요합니다" },
        { status: 400 }
      );
    }

    const dataSource = await getDataSource();
    const transactionRepo = dataSource.getRepository(Transaction);

    const transaction = await transactionRepo.findOne({ where: { id } });
    if (!transaction) {
      return NextResponse.json(
        { error: "거래를 찾을 수 없습니다" },
        { status: 404 }
      );
    }

    // 허용된 필드만 업데이트
    const allowedFields = [
      "name",
      "majorCategory",
      "middleCategory",
      "minorCategory",
    ];
    for (const field of allowedFields) {
      if (field in updateData) {
        (transaction as any)[field] = updateData[field];
      }
    }

    await transactionRepo.save(transaction);

    return NextResponse.json({
      success: true,
      data: transaction,
    });
  } catch (error) {
    console.error("거래 수정 에러:", error);
    return NextResponse.json(
      { error: "거래 수정 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "거래 ID가 필요합니다" },
        { status: 400 }
      );
    }

    const dataSource = await getDataSource();
    const transactionRepo = dataSource.getRepository(Transaction);

    const result = await transactionRepo.delete(parseInt(id));

    if (result.affected === 0) {
      return NextResponse.json(
        { error: "거래를 찾을 수 없습니다" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "거래가 삭제되었습니다",
    });
  } catch (error) {
    console.error("거래 삭제 에러:", error);
    return NextResponse.json(
      { error: "거래 삭제 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}



