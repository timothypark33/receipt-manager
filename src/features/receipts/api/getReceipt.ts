import { getBaseUrl } from "@/src/lib/api";
import type { Receipt } from "./getReceipts";

// 영수증 상세 조회 API
export const getReceipt = async (id: number): Promise<Receipt> => {
  const baseUrl = getBaseUrl();
  const url = `${baseUrl}/api/receipts/${id}`;

  const res = await fetch(url);

  if (!res.ok) {
    // 에러 응답 본문 확인
    let errorMessage = "영수증 조회 실패";
    try {
      const errorJson = await res.json();
      errorMessage = errorJson.error || `HTTP ${res.status}: ${res.statusText}`;
    } catch {
      errorMessage = `HTTP ${res.status}: ${res.statusText}`;
    }
    console.error("[getReceipt] API 에러:", errorMessage);
    throw new Error(errorMessage);
  }

  const json = await res.json();

  if (json.error) {
    console.error("[getReceipt] 응답 에러:", json.error);
    throw new Error(json.error);
  }

  return json.data;
};

