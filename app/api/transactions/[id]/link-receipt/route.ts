import { NextRequest, NextResponse } from "next/server";
import { getDataSource } from "@/src/lib/db";
import { Transaction } from "@/src/entities/Transaction";
import { Receipt } from "@/src/entities/Receipt";

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

export async function POST(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { id } = await params;
    const transactionId = parseInt(id);

    if (isNaN(transactionId)) {
      return NextResponse.json(
        { error: "잘못된 거래 ID입니다" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { receiptId } = body;

    if (!receiptId || isNaN(parseInt(receiptId))) {
      return NextResponse.json(
        { error: "영수증 ID가 필요합니다" },
        { status: 400 }
      );
    }

    const dataSource = await getDataSource();
    const transactionRepo = dataSource.getRepository(Transaction);
    const receiptRepo = dataSource.getRepository(Receipt);

    // 거래 내역 조회
    const transaction = await transactionRepo.findOne({
      where: { id: transactionId },
    });

    if (!transaction) {
      return NextResponse.json(
        { error: "거래 내역을 찾을 수 없습니다" },
        { status: 404 }
      );
    }

    // 영수증 조회
    const receipt = await receiptRepo.findOne({
      where: { id: receiptId },
    });

    if (!receipt) {
      return NextResponse.json(
        { error: "영수증을 찾을 수 없습니다" },
        { status: 404 }
      );
    }

    // Soft delete 확인
    if (receipt.deletedAt) {
      return NextResponse.json(
        { error: "삭제된 영수증입니다" },
        { status: 400 }
      );
    }

    // 이미 연결된 영수증 확인
    if (receipt.transactionId && receipt.transactionId !== transactionId) {
      const linkedTransaction = await transactionRepo.findOne({
        where: { id: receipt.transactionId },
      });

      return NextResponse.json(
        {
          error: "이미 연결된 영수증입니다",
          linkedTransactionId: receipt.transactionId,
          linkedTransactionDate: linkedTransaction?.date || null,
        },
        { status: 409 }
      );
    }

    // 금액 일치 확인
    const transactionAmount = transaction.withdrawal || transaction.deposit;

    if (transactionAmount !== receipt.total) {
      return NextResponse.json(
        {
          error: "금액이 일치하지 않습니다",
          transactionAmount,
          receiptAmount: receipt.total,
        },
        { status: 400 }
      );
    }

    // 연결 처리
    transaction.receiptId = receiptId;
    receipt.transactionId = transactionId;

    // 영수증에 storeName이 없으면 거래 내역의 name으로 업데이트
    if (!receipt.spender && transaction.name) {
      receipt.spender = transaction.name;
    }

    await transactionRepo.save(transaction);
    await receiptRepo.save(receipt);

    return NextResponse.json({
      success: true,
      data: {
        transactionId,
        receiptId,
        linkedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("영수증 연결 오류:", error);
    return NextResponse.json(
      {
        error: "영수증 연결 중 오류가 발생했습니다",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { id } = await params;
    const transactionId = parseInt(id);

    if (isNaN(transactionId)) {
      return NextResponse.json(
        { error: "잘못된 거래 ID입니다" },
        { status: 400 }
      );
    }

    const dataSource = await getDataSource();
    const transactionRepo = dataSource.getRepository(Transaction);
    const receiptRepo = dataSource.getRepository(Receipt);

    // 거래 내역 조회
    const transaction = await transactionRepo.findOne({
      where: { id: transactionId },
    });

    if (!transaction) {
      return NextResponse.json(
        { error: "거래 내역을 찾을 수 없습니다" },
        { status: 404 }
      );
    }

    if (!transaction.receiptId) {
      return NextResponse.json(
        { error: "연결된 영수증이 없습니다" },
        { status: 400 }
      );
    }

    // 영수증 조회
    const receipt = await receiptRepo.findOne({
      where: { id: transaction.receiptId },
    });

    // 연결 해제
    transaction.receiptId = null;
    await transactionRepo.save(transaction);

    if (receipt) {
      receipt.transactionId = null;
      await receiptRepo.save(receipt);
    }

    return NextResponse.json({
      success: true,
      message: "연결이 해제되었습니다",
    });
  } catch (error) {
    console.error("영수증 연결 해제 오류:", error);
    return NextResponse.json(
      {
        error: "영수증 연결 해제 중 오류가 발생했습니다",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
