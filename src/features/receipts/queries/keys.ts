export const receiptKeys = {
  all: ["receipts"] as const,
  lists: () => [...receiptKeys.all, "list"] as const,
  list: (filters?: {
    search?: string;
    status?: string;
    categoryId?: string;
    tagId?: string;
    month?: string;
    page?: number;
    limit?: number;
  }) => [...receiptKeys.lists(), filters] as const,
  details: () => [...receiptKeys.all, "detail"] as const,
  detail: (id: number) => [...receiptKeys.details(), id] as const,
  ocrParse: (id: number) => [...receiptKeys.all, "ocr-parse", id] as const,
};



