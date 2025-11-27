import { NextRequest, NextResponse } from "next/server";
import { getDataSource } from "@/src/lib/db";
import { Tag } from "@/src/entities";

export async function GET() {
  try {
    const dataSource = await getDataSource();
    const tagRepo = dataSource.getRepository(Tag);

    const tags = await tagRepo.find({
      order: { name: "ASC" },
    });

    return NextResponse.json({ data: tags });
  } catch (error) {
    console.error("태그 조회 에러:", error);
    return NextResponse.json(
      { error: "태그 조회 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, color } = body;

    if (!name) {
      return NextResponse.json(
        { error: "태그 이름이 필요합니다" },
        { status: 400 }
      );
    }

    const dataSource = await getDataSource();
    const tagRepo = dataSource.getRepository(Tag);

    // 중복 체크
    const existing = await tagRepo.findOne({ where: { name } });
    if (existing) {
      return NextResponse.json(
        { error: "이미 존재하는 태그입니다" },
        { status: 400 }
      );
    }

    const tag = tagRepo.create({
      name,
      color: color || "#3b82f6",
    });

    await tagRepo.save(tag);

    return NextResponse.json({
      success: true,
      data: tag,
    });
  } catch (error) {
    console.error("태그 생성 에러:", error);
    return NextResponse.json(
      { error: "태그 생성 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, name, color } = body;

    if (!id) {
      return NextResponse.json(
        { error: "태그 ID가 필요합니다" },
        { status: 400 }
      );
    }

    const dataSource = await getDataSource();
    const tagRepo = dataSource.getRepository(Tag);

    const tag = await tagRepo.findOne({ where: { id } });
    if (!tag) {
      return NextResponse.json(
        { error: "태그를 찾을 수 없습니다" },
        { status: 404 }
      );
    }

    if (name) tag.name = name;
    if (color) tag.color = color;

    await tagRepo.save(tag);

    return NextResponse.json({
      success: true,
      data: tag,
    });
  } catch (error) {
    console.error("태그 수정 에러:", error);
    return NextResponse.json(
      { error: "태그 수정 중 오류가 발생했습니다" },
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
        { error: "태그 ID가 필요합니다" },
        { status: 400 }
      );
    }

    const dataSource = await getDataSource();
    const tagRepo = dataSource.getRepository(Tag);

    const result = await tagRepo.delete(parseInt(id));

    if (result.affected === 0) {
      return NextResponse.json(
        { error: "태그를 찾을 수 없습니다" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "태그가 삭제되었습니다",
    });
  } catch (error) {
    console.error("태그 삭제 에러:", error);
    return NextResponse.json(
      { error: "태그 삭제 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}



