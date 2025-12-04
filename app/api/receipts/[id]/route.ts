import { NextRequest, NextResponse } from "next/server";
import { getDataSource } from "@/src/lib/db";
import { Receipt } from "@/src/entities";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {

    console.log("params.id",await params)
    const id = parseInt((await params).id);

    if (isNaN(id)) {
      return NextResponse.json(
        { error: "유효하지 않은 영수증 ID입니다" },
        { status: 400 }
      );
    }

    const dataSource = await getDataSource();
    const receiptRepo = dataSource.getRepository(Receipt);

    const receipt = await receiptRepo.findOne({
      where: { id },
      relations: ["vendor", "category", "tags"],
    });

    if (!receipt) {
      return NextResponse.json(
        { error: "영수증을 찾을 수 없습니다" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      data: receipt,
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

