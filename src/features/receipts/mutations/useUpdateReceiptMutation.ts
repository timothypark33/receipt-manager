"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  updateReceipt,
  type UpdateReceiptParams,
} from "../api/updateReceipt";
import { receiptKeys } from "../queries/keys";
import type { Receipt } from "../api/getReceipts";

interface UseUpdateReceiptMutationOptions {
  onSuccess?: (data: Receipt) => void;
  onError?: (error: Error) => void;
}

export const useUpdateReceiptMutation = (
  options: UseUpdateReceiptMutationOptions = {}
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: UpdateReceiptParams) => updateReceipt(params),
    onSuccess: (data) => {
      // 영수증 목록 쿼리 무효화 -> 자동 새로고침
      queryClient.invalidateQueries({ queryKey: receiptKeys.lists() });
      options.onSuccess?.(data);
    },
    onError: options.onError,
  });
};
