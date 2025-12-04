"use client";

import { useQuery } from "@tanstack/react-query";
import { receiptKeys } from "./keys";
import { getReceipt } from "../api/getReceipt";

export const useReceiptQuery = (id: number | null) => {
  return useQuery({
    queryKey: receiptKeys.detail(id!),
    queryFn: () => getReceipt(id!),
    enabled: id !== null,
    staleTime: 1000 * 60, // 1분
  });
};

