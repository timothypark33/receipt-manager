"use client";

import { useState, useEffect, useCallback } from "react";

export interface Transaction {
  id: number;
  date: string;
  name: string | null;
  withdrawal: number | null;
  deposit: number | null;
  majorCategory: string | null;
  middleCategory: string | null;
  minorCategory: string | null;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface UseTransactionsOptions {
  page?: number;
  limit?: number;
  search?: string;
  type?: "all" | "withdrawal" | "deposit";
  month?: string;
  majorCategory?: string;
}

export interface UseTransactionsReturn {
  transactions: Transaction[];
  pagination: Pagination;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useTransactions(
  options: UseTransactionsOptions = {}
): UseTransactionsReturn {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 50,
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: (options.page || 1).toString(),
        limit: (options.limit || 50).toString(),
        search: options.search || "",
        type: options.type || "all",
        month: options.month || "",
        majorCategory: options.majorCategory || "",
      });

      const res = await fetch(`/api/transactions?${params}`);
      const json = await res.json();

      if (json.data) {
        setTransactions(json.data);
        setPagination(json.pagination);
      } else {
        setError(json.error || "데이터 조회 실패");
      }
    } catch (err) {
      setError("네트워크 오류가 발생했습니다");
      console.error("거래 조회 실패:", err);
    } finally {
      setLoading(false);
    }
  }, [
    options.page,
    options.limit,
    options.search,
    options.type,
    options.month,
    options.majorCategory,
  ]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  return {
    transactions,
    pagination,
    loading,
    error,
    refetch: fetchTransactions,
  };
}



