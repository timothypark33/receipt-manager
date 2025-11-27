"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { uploadReceipts } from "../api/uploadReceipts";
import { receiptKeys } from "../queries/keys";

interface UseUploadReceiptsMutationOptions {
  onSuccess?: (message: string) => void;
  onError?: (error: Error) => void;
}

export const useUploadReceiptsMutation = (
  options: UseUploadReceiptsMutationOptions = {}
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (files: FileList | File[]) => uploadReceipts(files),
    onSuccess: (data) => {
      // 영수증 목록 쿼리 무효화 -> 자동 새로고침
      queryClient.invalidateQueries({ queryKey: receiptKeys.lists() });
      options.onSuccess?.(data.message);
    },
    onError: options.onError,
  });
};



