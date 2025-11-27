// AI Provider 타입
export type AIProvider = "gemini" | "groq";

// OCR 파싱 결과 타입
export interface OcrParseResult {
  vendor: string | null;
  amount: number | null;
  paidAt: string | null;
  memo: string | null;
  category: string | null;
  categoryMajor: string | null;
  categoryMiddle: string | null;
  categoryMinor: string | null;
}

// OCR 파싱 요청 파라미터
export interface ParseReceiptOcrParams {
  receiptId: number;
  provider: AIProvider;
  checkedFields: {
    category: boolean;
    amount: boolean;
    memo: boolean;
    paidAt: boolean;
  };
}

// OCR 파싱 API 호출
export const parseReceiptOcr = async (
  params: ParseReceiptOcrParams
): Promise<OcrParseResult> => {
  const res = await fetch("/api/receipts/ocr-parse", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || "OCR 파싱에 실패했습니다");
  }

  const json = await res.json();
  return json.data;
};
