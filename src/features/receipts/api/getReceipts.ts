import { getBaseUrl } from "@/src/lib/api";

// 영수증 타입
export interface Receipt {
  id: number;
  total: number;
  currency: string;
  paidAt: string;
  memo: string | null;
  status: string;
  filePath: string | null;
  thumbnailPath: string | null;
  vendor: { id: number; name: string } | null;
  category: { id: number; name: string } | null;
  categoryId: number | null;
  categoryMajor: string | null;
  categoryMiddle: string | null;
  categoryMinor: string | null;
  tags: { id: number; name: string; color: string }[];
  spender: string | null;
  hasPhysicalReceipt: number;
  isValidReceipt: number;
  createdAt: string;
  ocrFieldsJson: string | null;
  ocrRawText: string | null;
}

// 페이지네이션 타입
export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// API 응답 타입
export interface GetReceiptsResponse {
  data: Receipt[];
  pagination: Pagination;
}

// 요청 파라미터 타입
export interface GetReceiptsParams {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
}

// 영수증 목록 조회 API
export const getReceipts = async (
  params: GetReceiptsParams = {}
): Promise<GetReceiptsResponse> => {
  const searchParams = new URLSearchParams();

  if (params.page) searchParams.set("page", params.page.toString());
  if (params.limit) searchParams.set("limit", params.limit.toString());
  if (params.status) searchParams.set("status", params.status);
  if (params.search) searchParams.set("search", params.search);

  const baseUrl = getBaseUrl();
  const url = `${baseUrl}/api/receipts?${searchParams.toString()}`;

  const res = await fetch(url);
  console.log("res", res);

  if (!res.ok) {
    // 에러 응답 본문 확인
    let errorMessage = "영수증 목록 조회 실패";
    try {
      const errorJson = await res.json();
      errorMessage = errorJson.error || `HTTP ${res.status}: ${res.statusText}`;
    } catch {
      errorMessage = `HTTP ${res.status}: ${res.statusText}`;
    }
    console.error("[getReceipts] API 에러:", errorMessage);
    throw new Error(errorMessage);
  }

  const json = await res.json();

  if (json.error) {
    console.error("[getReceipts] 응답 에러:", json.error);
    throw new Error(json.error);
  }

  return {
    data: json.data,
    pagination: json.pagination,
  };
};
