"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { receiptKeys } from "./keys";
import { getReceipts, type GetReceiptsParams } from "../api/getReceipts";

export const useReceiptsQuery = (params: GetReceiptsParams = {}) => {
  return useSuspenseQuery({
    queryKey: receiptKeys.list(params),
    queryFn: () => getReceipts(params),
    staleTime: 1000 * 60, // 1분
  });
};



