import { NextRequest, NextResponse } from "next/server";
import { getDataSource } from "@/src/lib/db";
import { Category } from "@/src/entities/Category";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        { error: "파일이 필요합니다" },
        { status: 400 }
      );
    }

    // CSV 파일 읽기
    const text = await file.text();
    const lines = text.split("\n").filter((line) => line.trim());

    const dataSource = await getDataSource();
    const categoryRepo = dataSource.getRepository(Category);

    // 카테고리별로 ID를 추적하기 위한 맵
    const categoryIdMap = new Map<string, number>();

    // 카테고리를 생성하고 ID를 반환하는 헬퍼 함수
    const getOrCreateCategory = async (
      name: string,
      parentId: number | null = null
    ): Promise<number> => {
      const key = `${parentId}:${name}`;

      if (categoryIdMap.has(key)) {
        return categoryIdMap.get(key)!;
      }

      // DB에서 기존 카테고리 확인
      const existing = await categoryRepo.findOne({
        where: {
          name,
          parentId: parentId === null ? null : parentId
        } as any,
      });

      if (existing) {
        categoryIdMap.set(key, existing.id);
        return existing.id;
      }

      // 새 카테고리 생성
      const category = categoryRepo.create({
        name,
        parentId,
      });

      const saved = await categoryRepo.save(category);
      categoryIdMap.set(key, saved.id);
      return saved.id;
    };

    let created = 0;
    let skipped = 0;
    const errors: string[] = [];

    // 각 라인 처리
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      const parts = line.split(",").map((p) => p.trim());
      const [major, middle, minor] = parts;

      try {
        // major가 있는 경우
        if (major) {
          const majorId = await getOrCreateCategory(major, null);

          if (middle) {
            const middleId = await getOrCreateCategory(middle, majorId);

            if (minor) {
              await getOrCreateCategory(minor, middleId);
              created++;
            } else {
              // middle까지만
              created++;
            }
          } else {
            // major만
            created++;
          }
        } else {
          skipped++;
          errors.push(`Line ${i + 1}: major 카테고리가 없습니다`);
        }
      } catch (error) {
        skipped++;
        errors.push(
          `Line ${i + 1}: ${error instanceof Error ? error.message : "알 수 없는 오류"}`
        );
      }
    }

    return NextResponse.json({
      success: true,
      message: "CSV 가져오기 완료",
      stats: {
        totalLines: lines.length,
        created,
        skipped,
        errors: errors.length > 0 ? errors : undefined,
      },
    });
  } catch (error) {
    console.error("CSV 가져오기 오류:", error);
    return NextResponse.json(
      {
        success: false,
        error: "CSV 가져오기 중 오류가 발생했습니다",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
