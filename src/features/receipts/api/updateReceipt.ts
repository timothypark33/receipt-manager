import { getBaseUrl } from "@/src/lib/api";
import type { Receipt } from "./getReceipts";

// 영수증 수정 요청 타입
export interface UpdateReceiptParams {
  id: number;
  categoryId?: number | null;
  categoryMajor?: string | null;
  categoryMiddle?: string | null;
  categoryMinor?: string | null;
  total?: number;
  spender?: string;
  memo?: string;
  paidAt?: string;
  createdAt?: string;
  hasPhysicalReceipt?: number;
  isValidReceipt?: number;
  status?: string;
  tagIds?: number[];
}

// 영수증 수정 응답 타입
export interface UpdateReceiptResponse {
  success: boolean;
  data: Receipt;
}

// 영수증 수정 API 호출
export const updateReceipt = async (
  params: UpdateReceiptParams
): Promise<Receipt> => {
  const baseUrl = getBaseUrl();
  const res = await fetch(`${baseUrl}/api/receipts`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || "영수증 수정 실패");
  }

  const json: UpdateReceiptResponse = await res.json();
  if (!json.success) {
    throw new Error("영수증 수정 실패");
  }

  return json.data;
};
