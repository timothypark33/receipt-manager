"use client";

import { useMutation } from "@tanstack/react-query";
import {
  parseReceiptOcr,
  type ParseReceiptOcrParams,
  type OcrParseResult,
} from "../api/parseReceiptOcr";

interface UseParseReceiptOcrMutationOptions {
  onSuccess?: (data: OcrParseResult) => void;
  onError?: (error: Error) => void;
}

export const useParseReceiptOcrMutation = (
  options: UseParseReceiptOcrMutationOptions = {}
) => {
  return useMutation({
    mutationFn: (params: ParseReceiptOcrParams) => parseReceiptOcr(params),
    onSuccess: options.onSuccess,
    onError: options.onError,
  });
};



