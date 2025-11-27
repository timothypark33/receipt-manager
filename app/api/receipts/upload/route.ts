import { NextRequest, NextResponse } from "next/server";
import { getDataSource } from "@/src/lib/db";
import { Receipt } from "@/src/entities";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import crypto from "crypto";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const files = formData.getAll("files") as File[];

    if (!files || files.length === 0) {
      return NextResponse.json({ error: "파일이 없습니다" }, { status: 400 });
    }

    const dataSource = await getDataSource();
    const receiptRepo = dataSource.getRepository(Receipt);

    const uploadDir = join(process.cwd(), "public", "uploads", "receipts");
    
    // 디렉토리 생성 (없으면)
    await mkdir(uploadDir, { recursive: true });

    const savedReceipts: Receipt[] = [];

    for (const file of files) {
      // 파일 유효성 검사
      if (!file.type.startsWith("image/")) {
        continue; // 이미지가 아니면 스킵
      }

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      // 파일 해시 생성 (중복 감지용)
      const fileHash = crypto.createHash("md5").update(buffer).digest("hex");

      // 고유 파일명 생성
      const ext = file.name.split(".").pop() || "jpg";
      const filename = `${Date.now()}-${fileHash.slice(0, 8)}.${ext}`;
      const filePath = `/uploads/receipts/${filename}`;

      // 파일 저장
      await writeFile(join(uploadDir, filename), buffer);

      // DB에 영수증 레코드 생성
      const receipt = receiptRepo.create({
        total: 0, // 나중에 OCR 또는 수동 입력으로 채움
        paidAt: new Date().toISOString(),
        status: "pending",
        source: "upload",
        filePath,
        thumbnailPath: filePath, // 썸네일은 일단 원본과 동일
        fileHash,
        ocrStatus: "pending",
      });

      const saved = await receiptRepo.save(receipt);
      savedReceipts.push(saved);
    }

    return NextResponse.json({
      success: true,
      message: `${savedReceipts.length}개의 영수증이 업로드되었습니다`,
      data: savedReceipts,
    });
  } catch (error) {
    console.error("영수증 업로드 에러:", error);
    return NextResponse.json(
      { error: "영수증 업로드 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}



