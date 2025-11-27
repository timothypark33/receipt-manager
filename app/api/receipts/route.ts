import { NextRequest, NextResponse } from "next/server";
import { getDataSource } from "@/src/lib/db";
import { Receipt, Tag } from "@/src/entities";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const status = searchParams.get("status") || "";
    const search = searchParams.get("search") || "";

    const dataSource = await getDataSource();
    const receiptRepo = dataSource.getRepository(Receipt);

    const qb = receiptRepo
      .createQueryBuilder("r")
      .leftJoinAndSelect("r.vendor", "vendor")
      .leftJoinAndSelect("r.category", "category")
      .leftJoinAndSelect("r.tags", "tags");

    // 상태 필터
    if (status) {
      qb.andWhere("r.status = :status", { status });
    }

    // 검색
    if (search) {
      qb.andWhere("(r.memo LIKE :search OR vendor.name LIKE :search)", {
        search: `%${search}%`,
      });
    }

    qb.orderBy("r.paidAt", "DESC")
      .addOrderBy("r.id", "DESC")
      .skip((page - 1) * limit)
      .take(limit);

    const [receipts, total] = await qb.getManyAndCount();

    return NextResponse.json({
      data: receipts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    const errorStack = error instanceof Error ? error.stack : "";
    console.error("영수증 조회 에러:", errorMessage);
    console.error("스택 트레이스:", errorStack);
    return NextResponse.json(
      { 
        error: "영수증 조회 중 오류가 발생했습니다",
        detail: process.env.NODE_ENV === "development" ? errorMessage : undefined,
      },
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
        { error: "영수증 ID가 필요합니다" },
        { status: 400 }
      );
    }

    const dataSource = await getDataSource();
    const receiptRepo = dataSource.getRepository(Receipt);

    const receipt = await receiptRepo.findOne({
      where: { id },
      relations: ["tags"],
    });

    if (!receipt) {
      return NextResponse.json(
        { error: "영수증을 찾을 수 없습니다" },
        { status: 404 }
      );
    }

    // 허용된 필드만 업데이트
    const allowedFields = [
      "total",
      "memo",
      "paidAt",
      "createdAt",
      "categoryId",
      "vendorId",
      "spender",
      "hasPhysicalReceipt",
      "isValidReceipt",
      "status",
      "categoryMajor",
      "categoryMiddle",
      "categoryMinor",
    ];

    for (const field of allowedFields) {
      if (field in updateData) {
        (receipt as any)[field] = updateData[field];
      }
    }

    // 태그 업데이트
    if ("tagIds" in updateData && Array.isArray(updateData.tagIds)) {
      const tagRepo = dataSource.getRepository(Tag);
      receipt.tags = await tagRepo.findByIds(updateData.tagIds);
    }

    await receiptRepo.save(receipt);

    return NextResponse.json({
      success: true,
      data: receipt,
    });
  } catch (error) {
    console.error("영수증 수정 에러:", error);
    return NextResponse.json(
      { error: "영수증 수정 중 오류가 발생했습니다" },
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
        { error: "영수증 ID가 필요합니다" },
        { status: 400 }
      );
    }

    const dataSource = await getDataSource();
    const receiptRepo = dataSource.getRepository(Receipt);

    const result = await receiptRepo.delete(parseInt(id));

    if (result.affected === 0) {
      return NextResponse.json(
        { error: "영수증을 찾을 수 없습니다" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "영수증이 삭제되었습니다",
    });
  } catch (error) {
    console.error("영수증 삭제 에러:", error);
    return NextResponse.json(
      { error: "영수증 삭제 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}



