import { NextResponse } from "next/server";
import { getDataSource } from "@/src/lib/db";
import { unlink, readdir, rm } from "fs/promises";
import { join } from "path";

export async function POST() {
  try {
    const dataSource = await getDataSource();

    // 모든 테이블 데이터 삭제 (순서 중요: 외래키 관계 고려)
    await dataSource.query("DELETE FROM receipt_tags");
    await dataSource.query("DELETE FROM transaction_receipt_links");
    await dataSource.query("DELETE FROM receipts");
    await dataSource.query("DELETE FROM transactions");
    await dataSource.query("DELETE FROM tags");
    await dataSource.query("DELETE FROM categories");
    await dataSource.query("DELETE FROM vendors");
    await dataSource.query("DELETE FROM users");

    // SQLite auto-increment 리셋
    await dataSource.query("DELETE FROM sqlite_sequence");

    // 업로드된 이미지 파일 삭제
    const uploadsDir = join(process.cwd(), "public", "uploads", "receipts");
    try {
      const files = await readdir(uploadsDir);
      for (const file of files) {
        if (file !== ".gitkeep") {
          await unlink(join(uploadsDir, file));
        }
      }
    } catch {
      // 디렉토리가 없거나 비어있으면 무시
    }

    return NextResponse.json({
      success: true,
      message: "데이터베이스가 초기화되었습니다",
    });
  } catch (error) {
    console.error("DB 초기화 에러:", error);
    return NextResponse.json(
      { error: "데이터베이스 초기화 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}



