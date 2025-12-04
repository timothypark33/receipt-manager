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
        where: { parentId: null } as any,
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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, parentId } = body;

    if (!name) {
      return NextResponse.json(
        { error: "카테고리 이름은 필수입니다" },
        { status: 400 }
      );
    }

    const dataSource = await getDataSource();
    const categoryRepo = dataSource.getRepository(Category);

    // 중복 체크: 같은 부모 아래 같은 이름의 카테고리가 있는지 확인
    const existing = await categoryRepo.findOne({
      where: {
        name,
        parentId: parentId || null,
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "동일한 카테고리가 이미 존재합니다" },
        { status: 400 }
      );
    }

    const category = categoryRepo.create({
      name,
      parentId: parentId || null,
    });

    const saved = await categoryRepo.save(category);

    return NextResponse.json({ data: saved }, { status: 201 });
  } catch (error) {
    console.error("카테고리 생성 에러:", error);
    return NextResponse.json(
      { error: "카테고리 생성 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, name, parentId } = body;

    if (!id || !name) {
      return NextResponse.json(
        { error: "카테고리 ID와 이름은 필수입니다" },
        { status: 400 }
      );
    }

    const dataSource = await getDataSource();
    const categoryRepo = dataSource.getRepository(Category);

    const category = await categoryRepo.findOne({ where: { id } });

    if (!category) {
      return NextResponse.json(
        { error: "카테고리를 찾을 수 없습니다" },
        { status: 404 }
      );
    }

    // 중복 체크: 다른 카테고리가 같은 이름을 사용하는지 확인
    const existing = await categoryRepo.findOne({
      where: {
        name,
        parentId: parentId || null,
      },
    });

    if (existing && existing.id !== id) {
      return NextResponse.json(
        { error: "동일한 카테고리가 이미 존재합니다" },
        { status: 400 }
      );
    }

    category.name = name;
    category.parentId = parentId || null;

    const updated = await categoryRepo.save(category);

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error("카테고리 수정 에러:", error);
    return NextResponse.json(
      { error: "카테고리 수정 중 오류가 발생했습니다" },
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
        { error: "카테고리 ID는 필수입니다" },
        { status: 400 }
      );
    }

    const dataSource = await getDataSource();
    const categoryRepo = dataSource.getRepository(Category);

    const category = await categoryRepo.findOne({
      where: { id: parseInt(id) },
      relations: ["children"],
    });

    if (!category) {
      return NextResponse.json(
        { error: "카테고리를 찾을 수 없습니다" },
        { status: 404 }
      );
    }

    // 하위 카테고리가 있으면 삭제 불가
    if (category.children && category.children.length > 0) {
      return NextResponse.json(
        { error: "하위 카테고리가 있어 삭제할 수 없습니다" },
        { status: 400 }
      );
    }

    await categoryRepo.remove(category);

    return NextResponse.json({ message: "카테고리가 삭제되었습니다" });
  } catch (error) {
    console.error("카테고리 삭제 에러:", error);
    return NextResponse.json(
      { error: "카테고리 삭제 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}



