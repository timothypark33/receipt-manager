import { NextRequest, NextResponse } from "next/server";
import { getDataSource } from "@/src/lib/db";
import { Category } from "@/src/entities";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const level = searchParams.get("level"); // 1, 2, 3 (대/중/소)
    const parentId = searchParams.get("parent_id");

    const dataSource = await getDataSource();
    const categoryRepo = dataSource.getRepository(Category);

    let categories: Category[] = [];

    if (level === "1") {
      // 대분류: parent_id가 null인 카테고리
      categories = await categoryRepo.find({
        where: { parentId: null },
        order: { name: "ASC" },
      });
    } else if (parentId) {
      // 하위 분류: 특정 parent_id의 자식 카테고리
      categories = await categoryRepo.find({
        where: { parentId: parseInt(parentId) },
        order: { name: "ASC" },
      });
    } else {
      // 전체 조회
      categories = await categoryRepo.find({
        order: { name: "ASC" },
      });
    }

    return NextResponse.json({ data: categories });
  } catch (error) {
    console.error("카테고리 조회 에러:", error);
    return NextResponse.json(
      { error: "카테고리 조회 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}



