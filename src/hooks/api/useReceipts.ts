"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { receiptKeys } from "@/src/features/receipts/queries/keys";
import {
  getReceipts,
  type GetReceiptsParams,
  type Receipt,
  type Pagination,
} from "@/src/features/receipts/api/getReceipts";

// 타입 re-export
export type { Receipt, Pagination };

export interface UseReceiptsOptions {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
}

export interface UseReceiptsReturn {
  receipts: Receipt[];
  pagination: Pagination;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

const defaultPagination: Pagination = {
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 0,
};

export function useReceipts(options: UseReceiptsOptions = {}): UseReceiptsReturn {
  const queryClient = useQueryClient();

  const params: GetReceiptsParams = {
    page: options.page || 1,
    limit: options.limit || 20,
    status: options.status,
    search: options.search,
  };

  const { data, isLoading, isError, error } = useQuery({
    queryKey: receiptKeys.list(params),
    queryFn: () => getReceipts(params),
    staleTime: 1000 * 60, // 1분간 fresh 상태 유지
  });

  const refetch = async () => {
    await queryClient.invalidateQueries({ queryKey: receiptKeys.list(params) });
  };

  return {
    receipts: data?.data ?? [],
    pagination: data?.pagination ?? defaultPagination,
    loading: isLoading,
    error: isError ? (error as Error).message : null,
    refetch,
  };
}
