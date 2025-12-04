import { NextRequest, NextResponse } from "next/server";
import { getDataSource } from "@/src/lib/db";
import { Category } from "@/src/entities/Category";
import categoriesData from "@/src/data/categories.json";

interface CategoryItem {
  major: string | null;
  middle: string | null;
  minor: string | null;
}

export async function POST(request: NextRequest) {
  try {
    console.log("카테고리 데이터 로드 시작...");

    const dataSource = await getDataSource();
    const categoryRepo = dataSource.getRepository(Category);

    // 기존 데이터 삭제
    const existingCount = await categoryRepo.count();
    if (existingCount > 0) {
      console.log(`기존 카테고리 ${existingCount}개 삭제 중...`);
      await categoryRepo.clear();
    }

    const categories = categoriesData.categories as CategoryItem[];

    // 카테고리별로 ID를 추적하기 위한 맵
    const categoryIdMap = new Map<string, number>();

    // 카테고리를 생성하고 ID를 반환하는 헬퍼 함수
    const getOrCreateCategory = async (name: string, parentId: number | null = null): Promise<number> => {
      const key = `${parentId}:${name}`;

      if (categoryIdMap.has(key)) {
        return categoryIdMap.get(key)!;
      }

      const category = categoryRepo.create({
        name,
        parentId,
      });

      const saved = await categoryRepo.save(category);
      categoryIdMap.set(key, saved.id);
      return saved.id;
    };

    let count = 0;

    // categories.json의 각 항목을 그대로 처리
    for (const item of categories) {
      const { major, middle, minor } = item;

      // major가 있는 경우
      if (major && major !== "0") {
        const majorId = await getOrCreateCategory(major, null);

        if (middle) {
          const middleId = await getOrCreateCategory(middle, majorId);

          if (minor) {
            await getOrCreateCategory(minor, middleId);
          }
        }
      }
      // major가 없거나 "0"인 경우 - middle을 최상위로
      else if (middle) {
        const middleId = await getOrCreateCategory(middle, null);

        if (minor) {
          await getOrCreateCategory(minor, middleId);
        }
      }

      count++;
    }

    const finalCount = await categoryRepo.count();

    console.log(`완료! ${count}개 항목 처리, ${finalCount}개 카테고리 생성`);

    return NextResponse.json({
      success: true,
      message: "카테고리 데이터 로드 완료",
      stats: {
        processedItems: count,
        totalCategories: finalCount,
      },
    });
  } catch (error) {
    console.error("카테고리 로드 중 오류:", error);
    return NextResponse.json(
      {
        success: false,
        error: "카테고리 로드 중 오류가 발생했습니다",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
